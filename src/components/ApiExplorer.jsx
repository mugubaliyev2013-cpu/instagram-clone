import { useMemo, useState } from "react";
import { apiTools, API_KEY, instagramApi } from "../services/instagramApi";

export default function ApiExplorer() {
  const [selected, setSelected] = useState(apiTools[0].id);
  const [values, setValues] = useState(() => Object.fromEntries(apiTools.map(tool => [tool.id, Object.fromEntries(tool.fields.map(field => [field.name, field.value]))])));
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const tool = useMemo(() => apiTools.find(item => item.id === selected) || apiTools[0], [selected]);

  async function runEndpoint() {
    if (!API_KEY) {
      setError("RapidAPI kaliti topilmadi. Loyiha papkasidagi .env fayliga VITE_RAPIDAPI_KEY qiymatini kiriting, so‘ng serverni qayta ishga tushiring.");
      setResult(null);
      return;
    }
    setLoading(true); setError(""); setResult(null);
    try {
      const params = values[tool.id] || {};
      const response = await instagramApi.get(tool.path, { params });
      setResult(response.data);
    } catch (err) {
      const detail = err.response?.data;
      setError(typeof detail === "string" ? detail : detail ? JSON.stringify(detail, null, 2) : err.message || "API so‘rovida xatolik yuz berdi.");
    } finally { setLoading(false); }
  }

  return <section className="api-explorer">
    <div className="api-explorer-heading"><div><span className="api-kicker">RAPIDAPI INTEGRATION</span><h2>Instagram API bo‘limi</h2><p>Post, komment, musiqa, hashtag va lokatsiya ma’lumotlarini API orqali yuklang.</p></div><span className={`api-status ${API_KEY ? "is-ready" : "is-missing"}`}>{API_KEY ? "API key ulangan" : "API key kiritilmagan"}</span></div>
    <div className="api-tool-tabs">{apiTools.map(item => <button key={item.id} className={selected === item.id ? "active" : ""} onClick={() => { setSelected(item.id); setResult(null); setError(""); }}>{item.title}</button>)}</div>
    <div className="api-tool-card"><div className="api-tool-top"><div><h3>{tool.title}</h3><code>GET {tool.path}</code></div><span>Instagram Best Experience</span></div>
      {tool.fields.length > 0 ? <div className="api-fields">{tool.fields.map(field => <label key={field.name}><span>{field.label}</span><input value={values[tool.id]?.[field.name] ?? field.value} onChange={event => setValues(old => ({ ...old, [tool.id]: { ...old[tool.id], [field.name]: event.target.value } }))} /></label>)}</div> : <p className="api-no-fields">Bu endpoint qo‘shimcha parametr talab qilmaydi.</p>}
      <button className="api-run-button" onClick={runEndpoint} disabled={loading}>{loading ? "Yuklanmoqda..." : "API orqali yuklash"}</button>
      {error && <div className="api-error"><b>So‘rov bajarilmadi</b><pre>{error}</pre></div>}
      {result !== null && <div className="api-result"><div className="api-result-title"><b>API javobi</b><button onClick={() => navigator.clipboard?.writeText(JSON.stringify(result, null, 2))}>JSON nusxalash</button></div><pre>{JSON.stringify(result, null, 2)}</pre></div>}
    </div>
    <p className="api-footnote">Eslatma: natijalar RapidAPI obunangiz, endpoint ruxsatlari va Instagram ma’lumotlarining mavjudligiga bog‘liq.</p>
  </section>;
}
