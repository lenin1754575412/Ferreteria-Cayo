import { getCatalogProducts } from "@/features/catalog/server/product.repository";
import { brands } from "@/features/catalog/data/store";
import CayoModernHome from "./CayoModernHome";

export const dynamic = "force-dynamic";

export default async function Home() {
  const products = await getCatalogProducts();

  const allBrands = Array.from(
    new Map(
      [
        ...brands,
        ...products.map(product => product.brand),
        "3M", "Bosch", "CPP", "Cayo", "DeWalt",
        "Fischer", "Forte", "Makita", "Oatey",
        "Opalux", "Pacasmayo", "Pavco", "Philips",
        "Pretul", "Sika", "Stanley", "Tekno",
        "Truper", "Vainsa", "Vencedor", "Yale"
      ]
        .filter(brand => typeof brand === "string" && brand.trim())
        .map(brand => [brand.trim().toLowerCase(), brand.trim()])
    ).values()
  ).sort((a, b) => a.localeCompare(b, "es"));

  return (
    <CayoModernHome
      products={products.slice(0, 10)}
      allBrands={allBrands}
    />
  );
}