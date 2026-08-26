const valuesMatch = (currentValue, originalValue) =>
  Array.isArray(currentValue) || Array.isArray(originalValue)
    ? JSON.stringify(currentValue) === JSON.stringify(originalValue)
    : currentValue === originalValue;

export const getChangedScholarshipPayload = ({
  payload,
  formData,
  scholarship,
}) => {
  const comparablePayload = {
    ...payload,
    application_start_date: formData.application_start_date,
    application_end_date: formData.application_end_date,
  };
  const originalValues = {
    title: scholarship.title ?? "",
    description: scholarship.description ?? "",
    university_center_id: scholarship.university_center_id ?? "",
    requirements: Array.isArray(scholarship.requirements)
      ? scholarship.requirements
          .map((requirement) => String(requirement).trim())
          .filter(Boolean)
      : [],
    monto:
      scholarship.monto !== null &&
      scholarship.monto !== undefined &&
      scholarship.monto !== ""
        ? Number(scholarship.monto)
        : null,
    duracion: scholarship.duracion || null,
    target_audience: scholarship.target_audience || null,
    frequency: scholarship.frequency || null,
    support_type: scholarship.support_type || null,
    contact: scholarship.contact || null,
    url: scholarship.url || null,
    application_start_date:
      scholarship.application_start_date?.slice(0, 10) ?? "",
    application_end_date:
      scholarship.application_end_date?.slice(0, 10) ?? "",
    status: scholarship.status ?? "active",
  };
  const changedKeys = Object.keys(comparablePayload).filter(
    (key) => !valuesMatch(comparablePayload[key], originalValues[key]),
  );

  return Object.fromEntries(
    changedKeys.map((key) => [key, payload[key]]),
  );
};
