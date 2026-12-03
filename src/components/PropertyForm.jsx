import { useState } from "react";
import { useForm } from "react-hook-form";
import client, { errorMessage } from "../api/client";
import { API, imageUrl } from "../config";
import Icon from "./Icon";
import { Field, Spinner } from "./ui";
import { clean, pick, today } from "../utils/session";

// Seller form: add a new property (with photo) or edit an existing one
function PropertyForm({ sellerId, types, locations, property, onDone, onCancel }) {
    const editing = !!property;
    const [preview, setPreview] = useState(editing ? imageUrl(property.ImageURL1) : "");
    const [serverError, setServerError] = useState("");

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        defaultValues: {
            Title: property?.Title || "",
            Description: property?.Description || "",
            typeId: String(property?.typeId || Object.keys(types)[0] || "1"),
            locId: String(property?.locId || Object.keys(locations)[0] || "1"),
            ListingTypeId: String(property?.ListingTypeId || "1"),
            Address: property?.Address || "",
            State: property?.State || "Maharashtra",
            ZipCode: property?.ZipCode || "",
            Price: property?.Price ?? "",
            Area: property?.Area ?? "",
            Bedrooms: property?.Bedrooms ?? "",
            Bathrooms: property?.Bathrooms ?? "",
        },
    });

    const photo = register("Photo", {
        validate: (files) => editing || (files && files.length > 0) || "Choose a photo of the property",
        onChange: (e) => {
            const file = e.target.files?.[0];
            if (file) setPreview(URL.createObjectURL(file));
        },
    });

    const onSubmit = async (data) => {
        setServerError("");
        const values = {
            Title: clean(data.Title),
            Description: clean(data.Description),
            typeId: data.typeId,
            locId: data.locId,
            ListingTypeId: data.ListingTypeId,
            Address: clean(data.Address),
            State: clean(data.State),
            ZipCode: clean(data.ZipCode),
            Price: Number(data.Price) || 0,
            Area: Number(data.Area) || 0,
            Bedrooms: Number(data.Bedrooms) || 0,
            Bathrooms: Number(data.Bathrooms) || 0,
        };

        try {
            let res;
            if (editing) {
                res = await client.put(API.property, {
                    ...values,
                    PropertyID: pick(property, "PropertyID"),
                    SellerID: sellerId,
                    ListedDate: property.ListedDate || today(),
                });
            } else {
                const fd = new FormData();
                Object.entries(values).forEach(([k, v]) => fd.append(k, v));
                fd.append("SellerID", sellerId);
                fd.append("ListedDate", today());
                fd.append("ImageURL1", data.Photo[0]);
                res = await client.post(API.property, fd);
            }

            if (res.data.error) setServerError(res.data.error);
            else onDone(editing ? "Property updated." : "Property published.");
        } catch (err) {
            console.log(err);
            setServerError(errorMessage(err, "Could not save the property."));
        }
    };

    const num = (label, name, extra = {}) => (
        <Field label={label} error={errors[name]?.message}>
            <input type="number" min="0" className={`input ${errors[name] ? "invalid" : ""}`}
                {...register(name, {
                    required: `${label.replace(/ \(.*\)/, "")} is required`,
                    min: { value: 0, message: "Cannot be negative" },
                    ...extra,
                })} />
        </Field>
    );

    return (
        <div className="panel">
            <div className="panel-head">
                <h2>{editing ? "Edit property" : "Add a new property"}</h2>
                {onCancel && <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}>Cancel</button>}
            </div>

            {serverError && <div className="alert err" role="alert"><Icon name="alert" size={18} /> {serverError}</div>}

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="form-grid">
                    <Field label="Title" error={errors.Title?.message} className="full">
                        <input className={`input ${errors.Title ? "invalid" : ""}`} placeholder="e.g. Sunrise 2 BHK Apartment"
                            {...register("Title", { required: "Title is required", minLength: { value: 5, message: "Use at least 5 characters" } })} />
                    </Field>

                    <Field label="Description" error={errors.Description?.message} className="full">
                        <textarea rows={3} className={`textarea ${errors.Description ? "invalid" : ""}`} placeholder="What makes this property special?"
                            {...register("Description", { required: "Add a short description" })} />
                    </Field>

                    <Field label="Property type">
                        <select className="select" {...register("typeId")}>
                            {Object.entries(types).map(([id, n]) => <option key={id} value={id}>{n}</option>)}
                        </select>
                    </Field>
                    <Field label="Location">
                        <select className="select" {...register("locId")}>
                            {Object.entries(locations).map(([id, n]) => <option key={id} value={id}>{n}</option>)}
                        </select>
                    </Field>
                    <Field label="Listing type">
                        <select className="select" {...register("ListingTypeId")}>
                            <option value="1">For sale</option>
                            <option value="2">For rent (price per month)</option>
                        </select>
                    </Field>
                    {num("Price (₹)", "Price", { min: { value: 1, message: "Enter a price above 0" } })}

                    <Field label="Address" error={errors.Address?.message} className="full">
                        <input className={`input ${errors.Address ? "invalid" : ""}`} placeholder="Street, locality"
                            {...register("Address", { required: "Address is required" })} />
                    </Field>
                    <Field label="State" error={errors.State?.message}>
                        <input className={`input ${errors.State ? "invalid" : ""}`}
                            {...register("State", { required: "State is required", pattern: { value: /^[A-Za-z ]+$/, message: "Use letters only" } })} />
                    </Field>
                    <Field label="Zip code" error={errors.ZipCode?.message}>
                        <input inputMode="numeric" maxLength={6} className={`input ${errors.ZipCode ? "invalid" : ""}`}
                            {...register("ZipCode", { required: "Zip code is required", pattern: { value: /^[0-9]{6}$/, message: "Enter a 6 digit zip code" } })} />
                    </Field>

                    {num("Area (sq.ft)", "Area", { min: { value: 1, message: "Enter an area above 0" } })}
                    {num("Bedrooms", "Bedrooms")}
                    {num("Bathrooms", "Bathrooms")}

                    <Field label={editing ? "Photo" : "Photo"} error={errors.Photo?.message}
                        hint={editing ? "A photo can't be replaced after publishing." : "JPG or PNG, landscape works best."}>
                        {editing ? (
                            preview && <img src={preview} alt="" style={{ width: 120, height: 84, objectFit: "cover", borderRadius: 8 }} />
                        ) : (
                            <label className="file-drop">
                                {preview ? <img src={preview} alt="Selected" /> : <Icon name="upload" size={20} />}
                                <span>{preview ? "Change photo" : "Choose a photo"}</span>
                                <input type="file" accept="image/*" {...photo} />
                            </label>
                        )}
                    </Field>
                </div>

                <div className="form-actions" style={{ marginTop: 24 }}>
                    <button className="btn btn-accent btn-lg" disabled={isSubmitting}>
                        {isSubmitting ? <><Spinner /> Saving…</> : editing ? "Save changes" : "Publish property"}
                    </button>
                    {onCancel && <button type="button" className="btn btn-ghost btn-lg" onClick={onCancel}>Cancel</button>}
                </div>
            </form>
        </div>
    );
}

export default PropertyForm;
