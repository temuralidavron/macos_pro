import { useEffect, useState } from "react";
import {
  clearToken,
  createProduct,
  deleteProduct,
  getToken,
  listBrands,
  listCategories,
  listProducts,
  login,
  updateProduct,
  type Option,
  type Product,
  type ProductPayload,
} from "./api";
import OrdersPanel from "./OrdersPanel";

const STOREFRONT_ORIGIN = "http://localhost:3000";

function formatUzs(value: string): string {
  const n = parseFloat(value);
  if (Number.isNaN(n)) return value;
  return new Intl.NumberFormat("ru-RU").format(Math.round(n)) + " so'm";
}

function imageSrc(image: string): string {
  if (!image) return "";
  return image.startsWith("/") ? STOREFRONT_ORIGIN + image : image;
}

type FormState = {
  name: string;
  brand: string;
  category: string;
  price: string;
  old_price: string;
  image: string;
  description: string;
  is_active: boolean;
};

const EMPTY_FORM: FormState = {
  name: "",
  brand: "",
  category: "",
  price: "",
  old_price: "",
  image: "",
  description: "",
  is_active: true,
};

function App() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [view, setView] = useState<"products" | "orders">("products");
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Option[]>([]);
  const [brands, setBrands] = useState<Option[]>([]);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function loadAll() {
    const [p, c, b] = await Promise.all([listProducts(), listCategories(), listBrands()]);
    setProducts(p);
    setCategories(c);
    setBrands(b);
  }

  useEffect(() => {
    if (!getToken()) {
      setAuthed(false);
      return;
    }
    loadAll()
      .then(() => setAuthed(true))
      .catch(() => {
        clearToken();
        setAuthed(false);
      });
  }, []);

  async function doLogin(event: React.FormEvent) {
    event.preventDefault();
    setLoginError("");
    const ok = await login(loginForm.username, loginForm.password);
    if (!ok) {
      setLoginError("Login yoki parol xato");
      return;
    }
    try {
      await loadAll();
      setAuthed(true);
    } catch {
      setLoginError("Ruxsat yo'q (admin emas)");
      clearToken();
    }
  }

  function logout() {
    clearToken();
    setProducts([]);
    setAuthed(false);
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setError("");
  }

  function startEdit(p: Product) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      brand: String(p.brand),
      category: String(p.category),
      price: p.price,
      old_price: p.old_price ?? "",
      image: p.image,
      description: p.description,
      is_active: p.is_active,
    });
    setError("");
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!form.name || !form.price || !form.brand || !form.category) {
      setError("Nom, narx, brend va kategoriya majburiy");
      return;
    }
    const payload: ProductPayload = {
      name: form.name,
      brand: Number(form.brand),
      category: Number(form.category),
      price: form.price,
      old_price: form.old_price ? form.old_price : null,
      image: form.image,
      description: form.description,
      is_active: form.is_active,
    };
    const res = editingId
      ? await updateProduct(editingId, payload)
      : await createProduct(payload);
    if (!res.ok) {
      setError("Xatolik: " + (await res.text()));
      return;
    }
    resetForm();
    await loadAll();
  }

  async function remove(id: number) {
    if (!confirm("Mahsulot o'chirilsinmi?")) return;
    const res = await deleteProduct(id);
    if (res.ok) await loadAll();
  }

  if (authed === null) {
    return <div style={{ padding: 40 }}>Yuklanmoqda...</div>;
  }

  if (!authed) {
    return (
      <div className="login-wrap">
        <form className="login-card" onSubmit={doLogin}>
          <h2>
            elektro <span style={{ color: "#2563eb" }}>admin</span>
          </h2>
          {loginError && <div className="error">{loginError}</div>}
          <div className="field">
            <label>Login</label>
            <input
              value={loginForm.username}
              onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Parol</label>
            <input
              type="password"
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
            Kirish
          </button>
          <p style={{ fontSize: 12, color: "#6b7280", marginTop: 10 }}>Dev: admin / admin12345</p>
        </form>
      </div>
    );
  }

  return (
    <>
      <div className="topbar">
        <div className="topbar-inner">
          <span>
            elektro <span className="brand-dot">admin</span>
          </span>
          <button className="logout" onClick={logout}>
            Chiqish
          </button>
        </div>
      </div>
      <div className="subnav">
        <button
          className={view === "products" ? "navbtn active" : "navbtn"}
          onClick={() => setView("products")}
        >
          Mahsulotlar
        </button>
        <button
          className={view === "orders" ? "navbtn active" : "navbtn"}
          onClick={() => setView("orders")}
        >
          Buyurtmalar
        </button>
      </div>
      {view === "orders" ? (
        <OrdersPanel />
      ) : (
      <div className="layout">
        <div className="panel">
          <h2>Mahsulotlar ({products.length})</h2>
          <table>
            <thead>
              <tr>
                <th></th>
                <th>Nom</th>
                <th>Brend</th>
                <th>Kategoriya</th>
                <th>Narx</th>
                <th>Holat</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.image ? <img src={imageSrc(p.image)} alt="" /> : null}</td>
                  <td>{p.name}</td>
                  <td>{p.brand_name}</td>
                  <td>{p.category_name}</td>
                  <td>{formatUzs(p.price)}</td>
                  <td>
                    {p.is_active ? (
                      <span className="badge">Faol</span>
                    ) : (
                      <span className="badge off">Yashirin</span>
                    )}
                  </td>
                  <td>
                    <div className="actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => startEdit(p)}>
                        Tahrir
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(p.id)}>
                        O&apos;chirish
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="panel">
          <h2>{editingId ? "Mahsulotni tahrirlash" : "Yangi mahsulot"}</h2>
          {error && <div className="error">{error}</div>}
          <form onSubmit={submit}>
            <div className="field">
              <label>Nom</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="row">
              <div className="field" style={{ flex: 1 }}>
                <label>Brend</label>
                <select value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })}>
                  <option value="">—</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field" style={{ flex: 1 }}>
                <label>Kategoriya</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option value="">—</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="row">
              <div className="field" style={{ flex: 1 }}>
                <label>Narx</label>
                <input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </div>
              <div className="field" style={{ flex: 1 }}>
                <label>Eski narx</label>
                <input value={form.old_price} onChange={(e) => setForm({ ...form, old_price: e.target.value })} />
              </div>
            </div>
            <div className="field">
              <label>Rasm (URL yoki /products/...)</label>
              <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
            </div>
            <div className="field">
              <label>Tavsif</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="field checkbox">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              />
              <label style={{ margin: 0 }}>Faol (saytda ko&apos;rinadi)</label>
            </div>
            <div className="actions">
              <button type="submit" className="btn btn-primary">
                {editingId ? "Saqlash" : "Qo'shish"}
              </button>
              {editingId && (
                <button type="button" className="btn btn-ghost" onClick={resetForm}>
                  Bekor
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
      )}
    </>
  );
}

export default App;
