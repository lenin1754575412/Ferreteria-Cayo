import { NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { api, handle, useNeonCommerce } from "@/server/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(r: NextRequest) {
  return handle(r, async (user) => {
    api.requireRole(user, ["admin"]);
    if (useNeonCommerce) return { categories: await api.categoriesList(user) };
    const db = await api.database();

    const categories = api.all(db, `
      SELECT c.id, c.name, COUNT(p.id) AS total
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      GROUP BY c.id, c.name
      ORDER BY c.name
    `);

    return { categories };
  });
}

async function save(r: NextRequest, editing: boolean) {
  return handle(r, async (user, body) => {
    api.requireRole(user, ["admin"]);

    if (useNeonCommerce) return api.saveCategory(body, user, editing);
    const name = String(body.name ?? "").trim();
    const id = String(body.id ?? "");

    if (name.length < 2 || name.length > 100) {
      throw new api.AppError("Nombre invalido.", 400);
    }

    const db = await api.database();

    return api.txn(db, () => {
      const rows = api.all(db, "SELECT id, name FROM categories");
      const duplicate = rows.some((c: any) =>
        c.name.toLowerCase() === name.toLowerCase() &&
        (!editing || c.id !== id)
      );

      if (duplicate) {
        throw new api.AppError("La categoria ya existe.", 409);
      }

      if (editing) {
        if (!api.one(db, "SELECT id FROM categories WHERE id=?", [id])) {
          throw new api.AppError("Categoria no encontrada.", 404);
        }

        db.run(
          "UPDATE categories SET name=? WHERE id=?",
          [name, id]
        );
      } else {
        db.run(
          "INSERT INTO categories (id,name) VALUES (?,?)",
          [randomUUID(), name]
        );
      }

      return { success: true };
    });
  });
}

export async function POST(r: NextRequest) {
  return save(r, false);
}

export async function PATCH(r: NextRequest) {
  return save(r, true);
}

export async function DELETE(r: NextRequest) {
  return handle(r, async (user) => {
    api.requireRole(user, ["admin"]);

    const id = r.nextUrl.searchParams.get("id");
    if (useNeonCommerce) return api.deleteCategory(id, user);
    const db = await api.database();

    return api.txn(db, () => {
      if (!api.one(db, "SELECT id FROM categories WHERE id=?", [id])) {
        throw new api.AppError("Categoria no encontrada.", 404);
      }

      const used = api.one(
        db,
        "SELECT COUNT(*) AS total FROM products WHERE category_id=?",
        [id]
      );

      if (Number(used.total) > 0) {
        throw new api.AppError(
          "No puedes eliminar una categoria con productos.", 409
        );
      }

      db.run("DELETE FROM categories WHERE id=?", [id]);

      return { success: true };
    });
  });
}
