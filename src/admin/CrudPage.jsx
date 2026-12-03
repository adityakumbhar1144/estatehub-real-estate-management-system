import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import client, { errorMessage, getList } from "../api/client";
import { imageUrl } from "../config";
import AdminShell from "./AdminShell";
import Icon from "../components/Icon";
import { Empty, Field, Spinner } from "../components/ui";
import useConfirm from "../hooks/useConfirm";
import useToast from "../hooks/useToast";
import { pick, today } from "../utils/session";

const fieldDefault = (f) => f.defaultValue ?? (f.today ? today() : "");

// Generic Insert / Update / Delete screen for one database table.
// Uses react-hook-form for validation and axios for the PHP API.
function CrudPage({ config }) {
    const { title, singular, idKey, idLabel, url, fields, refs = {}, multipart, withImage, note } = config;
    const toast = useToast();
    const confirm = useConfirm();

    const defaults = useMemo(
        () => Object.fromEntries(fields.map((f) => [f.name, fieldDefault(f)])),
        [fields]
    );

    const [rows, setRows] = useState([]);
    const [refRows, setRefRows] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [query, setQuery] = useState("");

    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ defaultValues: defaults });

    // SHOW (GET)
    const load = useCallback(async () => {
        try {
            setLoading(true);
            setRows(await getList(url));
            setError("");
        } catch (err) {
            console.log(err);
            setError(errorMessage(err, `Failed to load ${title.toLowerCase()}`));
        } finally {
            setLoading(false);
        }
    }, [url, title]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        load();
    }, [load]);

    // other tables used by the dropdowns
    useEffect(() => {
        let alive = true;
        Object.entries(refs).forEach(([name, r]) => {
            getList(r.url).then((list) => alive && setRefRows((s) => ({ ...s, [name]: list }))).catch(() => {});
        });
        return () => { alive = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const refOptions = (name) => {
        const r = refs[name];
        return (refRows[name] || []).map((row) => ({
            value: String(pick(row, r.value)),
            label: `${pick(row, r.label)} (#${pick(row, r.value)})`,
        }));
    };

    const refLabel = (name, id) => {
        const r = refs[name];
        const row = (refRows[name] || []).find((x) => String(pick(x, r.value)) === String(id));
        return row ? pick(row, r.label) : `#${id}`;
    };

    const okResponse = (res) => res.data?.status !== false && !res.data?.error;
    const failMessage = (res, fallback) => res.data?.msg || res.data?.error || fallback;

    const clearForm = () => { setEditingId(null); reset(defaults); };

    // INSERT (POST)
    const insert = async (data) => {
        try {
            let res;
            if (multipart) {
                const fd = new FormData();
                fields.forEach((f) => fd.append(f.name, data[f.name]));
                if (withImage) fd.append("ImageURL1", data.ImageURL1[0]);
                res = await client.post(url, fd);
            } else {
                res = await client.post(url, Object.fromEntries(fields.map((f) => [f.name, data[f.name]])));
            }
            if (!okResponse(res)) return toast.error(failMessage(res, "Insert failed"));
            toast.success(`${singular} added.`);
            clearForm();
            load();
        } catch (err) {
            console.log(err);
            toast.error(errorMessage(err, "Insert failed"));
        }
    };

    // UPDATE (PUT)
    const update = async (data) => {
        try {
            const body = { [idKey]: editingId, ...Object.fromEntries(fields.map((f) => [f.name, data[f.name]])) };
            const res = await client.put(url, body);
            if (!okResponse(res)) return toast.error(failMessage(res, "Update failed"));
            toast.success(`${singular} updated.`);
            clearForm();
            load();
        } catch (err) {
            console.log(err);
            toast.error(errorMessage(err, "Update failed"));
        }
    };

    // DELETE
    const remove = async (row) => {
        const id = pick(row, idKey);
        const yes = await confirm({ title: `Delete ${singular.toLowerCase()} #${id}?`, message: "This permanently removes the record." });
        if (!yes) return;
        try {
            const res = await client.delete(url, { data: { [idKey]: id } });
            if (!okResponse(res)) return toast.error(failMessage(res, "Delete failed"));
            toast.success(`${singular} deleted.`);
            if (String(editingId) === String(id)) clearForm();
            load();
        } catch (err) {
            console.log(err);
            toast.error(errorMessage(err, "Delete failed"));
        }
    };

    // EDIT: copy a row into the form
    const edit = (row) => {
        setEditingId(pick(row, idKey));
        reset(Object.fromEntries(fields.map((f) => [f.name, String(pick(row, f.name) ?? fieldDefault(f))])));
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const editing = editingId !== null;
    const columns = fields.filter((f) => f.table !== false);
    const shown = rows.filter((r) => !query.trim() || JSON.stringify(r).toLowerCase().includes(query.trim().toLowerCase()));

    const renderInput = (f) => {
        const cls = `${f.type === "textarea" ? "textarea" : f.ref || f.options ? "select" : "input"} ${errors[f.name] ? "invalid" : ""}`;
        const rules = f.rules;
        if (f.ref || f.options) {
            const options = f.options || refOptions(f.ref);
            return (
                <select className={cls} {...register(f.name, rules)}>
                    <option value="">Select…</option>
                    {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
            );
        }
        if (f.type === "textarea") return <textarea rows={3} className={cls} {...register(f.name, rules)} />;
        return <input type={f.type || "text"} className={cls} step={f.type === "number" ? "any" : undefined} {...register(f.name, rules)} />;
    };

    const cell = (row, f) => {
        const v = pick(row, f.name);
        if (f.ref) return refLabel(f.ref, v);
        if (f.options) return f.options.find((o) => o.value === String(v))?.label || v;
        if (f.mask) return "••••••";
        if (f.name === "Price") return <span className="num">₹{Number(v).toLocaleString("en-IN")}</span>;
        return v;
    };

    return (
        <AdminShell active={config.tab} title={`${title} management`} subtitle={`Add, edit and remove ${title.toLowerCase()}`}>
            {note && <div className="alert info"><Icon name="info" size={18} /> {note}</div>}

            <div className="panel crud-form">
                <div className="panel-head">
                    <h2>{editing ? `Edit ${singular.toLowerCase()}` : `Add a ${singular.toLowerCase()}`}</h2>
                    {editing && <span className="mode-pill"><Icon name="edit" size={14} /> Editing {idLabel} {editingId}</span>}
                </div>

                <form noValidate onSubmit={handleSubmit(editing ? update : insert)}>
                    <div className="form-grid">
                        {fields.map((f) => (
                            <Field key={f.name} label={f.label} error={errors[f.name]?.message} className={f.full ? "full" : ""}>
                                {renderInput(f)}
                            </Field>
                        ))}
                        {withImage && !editing && (
                            <Field label="Photo" error={errors.ImageURL1?.message}>
                                <input type="file" accept="image/*" className={`input ${errors.ImageURL1 ? "invalid" : ""}`}
                                    {...register("ImageURL1", { validate: (f) => (f && f.length > 0) || "Property image is required" })} />
                            </Field>
                        )}
                    </div>
                    <div className="form-actions" style={{ marginTop: 22 }}>
                        <button className="btn btn-primary" disabled={isSubmitting}>
                            {isSubmitting ? <><Spinner /> Saving…</> : editing ? "Update" : "Insert"}
                        </button>
                        {editing && (
                            <button type="button" className="btn btn-danger-soft"
                                onClick={() => remove(rows.find((r) => String(pick(r, idKey)) === String(editingId)) || { [idKey]: editingId })}>
                                <Icon name="trash" size={16} /> Delete
                            </button>
                        )}
                        <button type="button" className="btn btn-ghost" onClick={clearForm}>{editing ? "Cancel" : "Clear"}</button>
                        {withImage && editing && <small className="muted">Photos can't be changed here. Delete and re-insert to use a new photo.</small>}
                    </div>
                </form>
            </div>

            <div className="crud-toolbar">
                <div className="input-icon">
                    <Icon name="search" size={18} />
                    <input className="input" placeholder={`Search ${title.toLowerCase()}…`} value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search table" />
                </div>
                <div className="form-actions">
                    <span className="muted num">{shown.length} of {rows.length} record{rows.length === 1 ? "" : "s"}</span>
                    <button className="btn btn-outline btn-sm" onClick={load}><Icon name="refresh" size={15} /> Show</button>
                </div>
            </div>

            {error && <div className="alert err"><Icon name="alert" size={18} /> {error}</div>}

            {loading ? (
                <div className="skeleton" style={{ height: 220, borderRadius: 12 }} />
            ) : shown.length === 0 ? (
                <div className="panel"><Empty icon="database" title={rows.length ? "No records match your search" : `No ${title.toLowerCase()} yet`} compact>
                    {rows.length ? "Try a different search term." : "Use the form above to add the first record."}
                </Empty></div>
            ) : (
                <div className="table-wrap">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>{idLabel}</th>
                                {withImage && <th>Image</th>}
                                {columns.map((f) => <th key={f.name}>{f.label}</th>)}
                                <th style={{ textAlign: "right" }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {shown.map((row) => {
                                const id = pick(row, idKey);
                                return (
                                    <tr key={id} className={String(editingId) === String(id) ? "selected" : ""}>
                                        <td className="num">{id}</td>
                                        {withImage && <td>{row.ImageURL1 && <img className="thumb" src={imageUrl(row.ImageURL1)} alt="" />}</td>}
                                        {columns.map((f) => <td key={f.name} className={f.type === "textarea" || f.name === "Title" ? "clip" : ""}>{cell(row, f)}</td>)}
                                        <td>
                                            <div className="row-actions">
                                                <button className="btn btn-soft btn-sm" onClick={() => edit(row)}><Icon name="edit" size={15} /> Edit</button>
                                                <button className="btn btn-danger-soft btn-sm" onClick={() => remove(row)} aria-label={`Delete ${singular} ${id}`}><Icon name="trash" size={15} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </AdminShell>
    );
}

export default CrudPage;
