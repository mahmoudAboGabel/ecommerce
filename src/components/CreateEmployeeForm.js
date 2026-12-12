
"use client";

import { useEffect, useState } from "react";
import { createUserByAdmin } from "@/lib/auth";

import {
  ENDPOINTS,
  getJSON,
  toList
} from "@/app/Apiconfig";

import {
  Alert,
  EMAIL_RE,
  Field,
  PasswordInput,
  SubmitButton,
  inputCls
} from "@/components/formKit";

const EMPTY = {
  fullName: "",
  email: "",
  phoneNumber: "",
  password: "",
  confirmPassword: "",
  CityId: "",
  area: "",
  address: ""
};

export default function CreateEmployeeForm({ onCreated }) {

  const [v, setV] = useState(EMPTY);

  const [image, setImage] = useState(null);
  const [fileKey, setFileKey] = useState(0);

  const [cities, setCities] = useState([]);
  const [citiesLoading, setCitiesLoading] = useState(true);
  const [citiesError, setCitiesError] = useState("");

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // =========================
  // Load Cities
  // =========================

  useEffect(() => {

    let active = true;

    async function loadCities() {

      try {

        setCitiesLoading(true);
        setCitiesError("");

        const data = await getJSON(ENDPOINTS.cities);

        const result = toList(data);

        if (active) {

          setCities(
            result.filter(
              (city) =>
                Number.isInteger(Number(city.id)) &&
                Number(city.id) > 0
            )
          );

        }

      } catch (err) {

        if (active) {
          setCitiesError(
            err.message || "Failed to load cities."
          );
        }

      } finally {

        if (active) {
          setCitiesLoading(false);
        }

      }

    }

    loadCities();

    return () => {
      active = false;
    };

  }, []);

  // =========================
  // Input Handler
  // =========================

  const set = (key) => (e) => {

    const value = e.target.value;

    setV((prev) => ({
      ...prev,
      [key]: value
    }));

    setErrors((prev) => ({
      ...prev,
      [key]: ""
    }));

  };

  const cls = (key) =>
    `${inputCls} ${
      errors[key] ? "border-danger" : "border-line"
    }`;

  const aria = (key) => ({
    "aria-invalid": !!errors[key],
    "aria-describedby": errors[key]
      ? `e-${key}-error`
      : undefined
  });

  // =========================
  // Validation
  // =========================

  const validate = () => {

    const e = {};

    if (!v.fullName.trim()) {
      e.fullName = "Enter the employee's full name.";
    }

    if (!EMAIL_RE.test(v.email)) {
      e.email = "Enter a valid email address.";
    }

    if (!v.phoneNumber.trim()) {
      e.phoneNumber = "Enter a phone number.";
    }

    if (v.password.length < 8) {
      e.password = "Use at least 8 characters.";
    }

    if (v.confirmPassword !== v.password) {
      e.confirmPassword = "Passwords don't match.";
    }

    const selectedCityId = Number(v.CityId);

    const cityExists = cities.some(
      (city) => Number(city.id) === selectedCityId
    );

    if (
      !v.CityId ||
      !Number.isInteger(selectedCityId) ||
      selectedCityId < 1 ||
      !cityExists
    ) {
      e.CityId = "Please select a valid city.";
    }

    if (!v.area.trim()) {
      e.area = "Enter the employee's area.";
    }

    if (!v.address.trim()) {
      e.address = "Enter the employee's address.";
    }

    if (image && !image.type.startsWith("image/")) {
      e.image = "Choose an image file.";
    }

    return e;

  };

  // =========================
  // Submit
  // =========================

  const submit = async (ev) => {

    ev.preventDefault();

    setServerError("");
    setSuccess("");

    const validationErrors = validate();

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {

      // تأكيد القيمة قبل الإرسال
      const payload = {
        ...v,
        CityId: String(Number(v.CityId))
      };

      const created = await createUserByAdmin(
        payload,
        image
      );

      setSuccess(
        `${v.fullName.trim()} was added to the team.`
      );

      onCreated?.(
        created ?? {
          fullName: v.fullName,
          email: v.email,
          CityId: Number(v.CityId),
          role: "Administrator"
        }
      );

      setV(EMPTY);
      setImage(null);
      setFileKey((k) => k + 1);
      setErrors({});

    } catch (err) {

      setServerError(
        err.status === 401 || err.status === 403
          ? "Only administrators can add employees."
          : err.message || "Something went wrong."
      );

    } finally {

      setLoading(false);

    }

  };

  // =========================
  // UI
  // =========================

  return (

    <form
      onSubmit={submit}
      noValidate
      className="space-y-4"
    >

      {success && (
        <Alert tone="success">
          {success}
        </Alert>
      )}

      {serverError && (
        <Alert>
          {serverError}
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2">

        {/* Full Name */}

        <Field
          label="Full name"
          id="e-fullName"
          error={errors.fullName}
          className="sm:col-span-2"
        >
          <input
            id="e-fullName"
            value={v.fullName}
            onChange={set("fullName")}
            disabled={loading}
            className={cls("fullName")}
            {...aria("fullName")}
          />
        </Field>

        {/* Email */}

        <Field
          label="Email"
          id="e-email"
          error={errors.email}
        >
          <input
            id="e-email"
            type="email"
            value={v.email}
            onChange={set("email")}
            autoComplete="off"
            disabled={loading}
            className={cls("email")}
            {...aria("email")}
          />
        </Field>

        {/* Phone */}

        <Field
          label="Phone number"
          id="e-phoneNumber"
          error={errors.phoneNumber}
        >
          <input
            id="e-phoneNumber"
            type="tel"
            value={v.phoneNumber}
            onChange={set("phoneNumber")}
            disabled={loading}
            className={cls("phoneNumber")}
            {...aria("phoneNumber")}
          />
        </Field>

        {/* Password */}

        <Field
          label="Password"
          id="e-password"
          error={errors.password}
        >
          <PasswordInput
            id="e-password"
            value={v.password}
            onChange={set("password")}
            error={errors.password}
            autoComplete="new-password"
            disabled={loading}
          />
        </Field>

        {/* Confirm Password */}

        <Field
          label="Confirm password"
          id="e-confirmPassword"
          error={errors.confirmPassword}
        >
          <PasswordInput
            id="e-confirmPassword"
            value={v.confirmPassword}
            onChange={set("confirmPassword")}
            error={errors.confirmPassword}
            autoComplete="new-password"
            disabled={loading}
          />
        </Field>

        {/* City Dropdown */}

        <Field
          label="City"
          id="e-CityId"
          error={errors.CityId}
          className="sm:col-span-2"
        >

          <select
            id="e-CityId"
            name="CityId"
            value={v.CityId}
            onChange={set("CityId")}
            disabled={loading || citiesLoading || !!citiesError}
            className={cls("CityId")}
            {...aria("CityId")}
          >

            <option value="">
              {citiesLoading
                ? "Loading cities..."
                : citiesError
                  ? "Unable to load cities"
                  : "Select a city"}
            </option>

            {cities.map((city) => (

              <option
                key={city.id}
                value={String(city.id)}
              >
                {city.name} - Shipping: {city.shippingPrice}
              </option>

            ))}

          </select>

          {citiesError && (
            <p className="mt-1 text-xs text-danger">
              {citiesError}
            </p>
          )}

          {v.CityId && (
            <p className="mt-1 text-xs text-muted">

              Selected city:{" "}
              {
                cities.find(
                  (city) =>
                    Number(city.id) === Number(v.CityId)
                )?.name
              }

              {" | "}

              Shipping price:{" "}
              {
                cities.find(
                  (city) =>
                    Number(city.id) === Number(v.CityId)
                )?.shippingPrice
              }

            </p>
          )}

        </Field>

        {/* Area */}

        <Field
          label="Area"
          id="e-area"
          error={errors.area}
        >
          <input
            id="e-area"
            value={v.area}
            onChange={set("area")}
            disabled={loading}
            className={cls("area")}
            {...aria("area")}
          />
        </Field>

        {/* Address */}

        <Field
          label="Address"
          id="e-address"
          error={errors.address}
        >
          <input
            id="e-address"
            value={v.address}
            onChange={set("address")}
            disabled={loading}
            className={cls("address")}
            {...aria("address")}
          />
        </Field>

        {/* Profile Image */}

        <Field
          label="Profile image (optional)"
          id="e-image"
          error={errors.image}
          className="sm:col-span-2"
        >
          <input
            key={fileKey}
            id="e-image"
            type="file"
            accept="image/*"
            disabled={loading}
            onChange={(e) =>
              setImage(e.target.files?.[0] ?? null)
            }
            className="block w-full rounded-lg border border-line bg-white text-sm text-muted file:me-3 file:h-11 file:cursor-pointer file:border-0 file:bg-field file:px-4 file:text-sm file:font-semibold file:text-ink hover:file:bg-[#e8e8e0]"
          />
        </Field>

      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">

        <p className="text-xs text-muted">
          New employees get Administrator permissions.
        </p>

        <SubmitButton
          loading={loading}
          disabled={
            citiesLoading ||
            cities.length === 0 ||
            !!citiesError
          }
          className="w-full sm:w-auto"
        >
          {loading ? "Adding…" : "Add employee"}
        </SubmitButton>

      </div>

    </form>

  );

}
