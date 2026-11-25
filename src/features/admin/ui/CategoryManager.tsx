"use client";

import { useEffect, useState, FormEvent } from "react";

type Category = {
  id: string;
  name: string;
  total: number;
};

export function CategoryManager() {
  const [rows, setRows] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState("");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const endpoint = "/api/admin/categories";

  async function load() {
    try {
      const response = await fetch(endpoint, {
        cache: "no-store"
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error);

      setRows(data.categories);
    } catch (error: any) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const response = await fetch(endpoint, {
        method: editing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          id: editing,
          name
        })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error);

      setMessage(
        editing
          ? "Categoría actualizada correctamente."
          : "Categoría registrada correctamente."
      );

      setName("");
      setEditing("");
      await load();

    } catch (error: any) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(category: Category) {
    if (!confirm("¿Eliminar " + category.name + "?")) return;

    setBusy(true);

    try {
      const response = await fetch(
        endpoint + "?id=" + encodeURIComponent(category.id),
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json"
          }
        }
      );

      const data = await response.json();

      if (!response.ok) throw new Error(data.error);

      setMessage("Categoría eliminada correctamente.");

      if (editing === category.id) {
        setEditing("");
        setName("");
      }

      await load();

    } catch (error: any) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  const filtered = rows.filter(category =>
    category.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <section className="cayo-card">
      <h2>Gestión de categorías</h2>

      <p>Administra las categorías de los productos de Ferretería Cayo.</p>

      <p>
        <strong>Total de categorías: {rows.length}</strong>
      </p>

      <p role="status">{message}</p>

      <form className="cayo-form" onSubmit={save}>
        <h3>
          {editing ? "Editar categoría" : "Nueva categoría"}
        </h3>

        <label>
          Nombre de la categoría
          <input
            required
            minLength={2}
            maxLength={100}
            placeholder="Ej. Herramientas eléctricas"
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </label>

        <div className="button-row">
          <button className="btn" disabled={busy}>
            {busy
              ? "Procesando..."
              : editing
                ? "Guardar cambios"
                : "Agregar categoría"}
          </button>

          <button
            type="button"
            onClick={() => {
              setName("");
              setEditing("");
              setMessage("");
            }}
          >
            Limpiar
          </button>
        </div>
      </form>

      <label>
        Buscar categoría
        <input
          placeholder="Escribe el nombre..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </label>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>N°</th>
              <th>Categoría</th>
              <th>Productos</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((category, index) => (
              <tr key={category.id}>
                <td>{index + 1}</td>
                <td>{category.name}</td>
                <td>{category.total}</td>
                <td>
                  <div className="button-row">
                    <button
                      disabled={busy}
                      onClick={() => {
                        setEditing(category.id);
                        setName(category.name);
                        setMessage("");
                      }}
                    >
                      Editar
                    </button>

                    <button
                      disabled={busy || category.total > 0}
                      style={{ color: "#dc2626" }}
                      onClick={() => remove(category)}
                    >
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filtered.length === 0 && (
              <tr>
                <td colSpan={4}>
                  No hay categorías para mostrar.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
