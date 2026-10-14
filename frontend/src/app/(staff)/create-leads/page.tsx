"use client";

import { useEffect, useState } from "react";
import { Button } from "@/shared/ui/button/Button";
import { api } from "@/shared/api/api";
import { User, Phone, Mail, Home, MapPin, Building2, Pin, ClipboardList } from "lucide-react";

interface WorkLocationOption {
  id: string;
  name: string;
}

interface SupervisorOption {
  id: string;
  name: string;
  role: string;
}

interface FormState {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  assignToSelf: boolean;
  markConverted: boolean;
  selectedLoanTypeId: string;
  locationId: string;
  supervisorId: string;
  note: string;
}

export default function CreateLeadsPage() {
  const [form, setForm] = useState<FormState>({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    assignToSelf: false,
    markConverted: false,
    selectedLoanTypeId: "",
    locationId: "",
    supervisorId: "",
    note: "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [locations, setLocations] = useState<WorkLocationOption[]>([]);
  const [supervisors, setSupervisors] = useState<SupervisorOption[]>([]);
  const [isLoadingLocations, setIsLoadingLocations] = useState(false);
  const [isLoadingSupervisors, setIsLoadingSupervisors] = useState(false);
  const [locationsError, setLocationsError] = useState<string | null>(null);
  const [supervisorsError, setSupervisorsError] = useState<string | null>(null);
  const [loanTypes, setLoanTypes] = useState<{ id: string; name: string }[]>([]);
  const [isLoadingLoanTypes, setIsLoadingLoanTypes] = useState(false);
  const [loanTypesError, setLoanTypesError] = useState<string | null>(null);

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const loadLocations = async () => {
    setIsLoadingLocations(true);
    setLocationsError(null);
    try {
      const response = await api.get<{
        locations: { id: string; name: string }[];
      }>("/leads/staff/work-locations");
      const items = response.data.locations || [];
      setLocations(items.map((loc) => ({ id: loc.id, name: loc.name })));
      if (items.length === 0) {
        setLocationsError("No active work locations found.");
      }
    } catch (error) {
      console.error("Failed to load work locations", error);
      setLocationsError("Failed to load work locations.");
    } finally {
      setIsLoadingLocations(false);
    }
  };

  const loadSupervisors = async (locationId: string) => {
    if (!locationId) {
      setSupervisors([]);
      return;
    }

    setIsLoadingSupervisors(true);
    setSupervisorsError(null);
    try {
      const response = await api.get<{
        users: { id: string; name: string; role?: any }[];
      }>("/leads/staff/users-by-location", {
        params: { workLocationId: locationId, role: "SUPERVISOR" },
      });
      const items = response.data.users || [];
      const mapped: SupervisorOption[] = items.map((u) => {
        let roleName = "Supervisor";
        const rawRole = (u as any).role;
        if (typeof rawRole === "string") roleName = rawRole;
        else if (rawRole && typeof rawRole.name === "string") roleName = rawRole.name;
        return {
          id: u.id,
          name: u.name,
          role: roleName,
        };
      });
      setSupervisors(mapped);
      if (mapped.length === 0) {
        setSupervisorsError("No supervisors found for this location.");
      }
    } catch (error) {
      console.error("Failed to load supervisors", error);
      setSupervisorsError("Failed to load supervisors.");
      setSupervisors([]);
    } finally {
      setIsLoadingSupervisors(false);
    }
  };

  useEffect(() => {
    loadLocations();
  }, []);

  // When markConverted is enabled, fetch loan types so user can choose
  useEffect(() => {
    const loadLoanTypes = async () => {
      if (!form.markConverted || loanTypes.length > 0 || isLoadingLoanTypes) return;
      setIsLoadingLoanTypes(true);
      setLoanTypesError(null);
      try {
        const response = await api.get<{ items: { id: string; name: string }[] }>(
          "/loan-types"
        );
        const items = response.data.items || [];
        setLoanTypes(items);
        if (items.length === 0) {
          setLoanTypesError("No loan types found.");
        }
      } catch (error) {
        console.error("Failed to load loan types", error);
        setLoanTypesError("Failed to load loan types.");
      } finally {
        setIsLoadingLoanTypes(false);
      }
    };

    loadLoanTypes();
  }, [form.markConverted, loanTypes.length, isLoadingLoanTypes]);

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof FormState, string>> = {};

    if (!form.firstName.trim()) nextErrors.firstName = "First name is required";
    if (!form.lastName.trim()) nextErrors.lastName = "Last name is required";
    if (!form.phone.trim()) nextErrors.phone = "Phone is required";
    else if (form.phone.trim().length !== 10) nextErrors.phone = "Phone must be 10 digits";
    if (!form.address.trim()) nextErrors.address = "Address is required";
    if (!form.city.trim()) nextErrors.city = "City is required";
    if (!form.state.trim()) nextErrors.state = "State is required";
    if (!form.pincode.trim()) nextErrors.pincode = "Pincode is required";

    // When marking converted, require a loan type selection so we can
    // store that as the remark for the conversion event.
    if (form.markConverted && !form.selectedLoanTypeId) {
      nextErrors.selectedLoanTypeId = "Please select a loan type";
    }

    // Require location & supervisor only when we're explicitly assigning
    // to a supervisor (not assigning to self and not marking converted).
    if (!form.assignToSelf && !form.markConverted) {
      if (!form.locationId) nextErrors.locationId = "Please select a company location";
      if (!form.supervisorId) nextErrors.supervisorId = "Please select a supervisor";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setApiError(null);
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const payload: any = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
        note: form.note.trim() || undefined,
      };

      // Only send currentOwnerId when explicitly assigning to a supervisor.
      // When assignToSelf is true, backend will treat the authenticated user
      // as both source and owner (self-assignment).
      if (!form.assignToSelf && form.supervisorId) {
        payload.currentOwnerId = form.supervisorId;
      }

      const createResponse = await api.post("/mobile/leads", payload);
      const leadId = (createResponse as any)?.data?.lead?.id as string | undefined;

      // If user chose to mark as converted at creation time, call the
      // same mark-converted action used in the mobile app so that
      // LeadEvent.oldStatus/newStatus are updated correctly.
      if (form.markConverted && leadId) {
        const selectedLoanTypeName =
          loanTypes.find((lt) => lt.id === form.selectedLoanTypeId)?.name ||
          "Converted lead";

        try {
          await api.post("/mobile/leads/actions/mark-converted", {
            leadId,
            remark: selectedLoanTypeName,
            loanTypeId: form.selectedLoanTypeId,
          });
        } catch (convertError: any) {
          console.error("Failed to mark lead as converted after creation", convertError);
          const msg =
            convertError?.response?.data?.error ||
            convertError?.message ||
            "Lead was created but failed to mark as converted.";
          setApiError(msg);
          // Do not proceed as success when conversion failed
          return;
        }
      }

      setForm({
        firstName: "",
        lastName: "",
        phone: "",
        email: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
        assignToSelf: false,
        markConverted: false,
        selectedLoanTypeId: "",
        locationId: "",
        supervisorId: "",
        note: "",
      });
      setSupervisors([]);
      if (typeof window !== "undefined") {
        window.alert("Lead created successfully.");
      }
    } catch (error: any) {
      console.error("Failed to create lead", error);
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Failed to create lead.";
      setApiError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Create New Lead</h1>
          <p className="text-gray-600 mt-1 text-sm">
            Capture a new lead and optionally assign it to a supervisor. Available for
            Field Agents and Seniors.
          </p>
        </div>
      </div>

      <div className="max-w-2xl">
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6"
        >
          {apiError && (
            <div className="text-sm text-red-600 border border-red-200 bg-red-50 rounded-md px-3 py-2">
              {apiError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-700 flex items-center gap-1">
                <User className="w-3 h-3 text-gray-400" />
                First Name<span className="text-red-500 ml-0.5">*</span>
              </label>
              <input
                className={`border rounded-md px-2.5 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.firstName ? "border-red-500" : "border-gray-300"
                }`}
                value={form.firstName}
                onChange={(e) => updateField("firstName", e.target.value)}
              />
              {errors.firstName && (
                <p className="text-xs text-red-600 mt-0.5">{errors.firstName}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-700 flex items-center gap-1">
                <User className="w-3 h-3 text-gray-400" />
                Last Name<span className="text-red-500 ml-0.5">*</span>
              </label>
              <input
                className={`border rounded-md px-2.5 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.lastName ? "border-red-500" : "border-gray-300"
                }`}
                value={form.lastName}
                onChange={(e) => updateField("lastName", e.target.value)}
              />
              {errors.lastName && (
                <p className="text-xs text-red-600 mt-0.5">{errors.lastName}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-700 flex items-center gap-1">
                <Phone className="w-3 h-3 text-gray-400" />
                Phone<span className="text-red-500 ml-0.5">*</span>
              </label>
              <input
                className={`border rounded-md px-2.5 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.phone ? "border-red-500" : "border-gray-300"
                }`}
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                maxLength={10}
              />
              {errors.phone && (
                <p className="text-xs text-red-600 mt-0.5">{errors.phone}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-700 flex items-center gap-1">
                <Mail className="w-3 h-3 text-gray-400" />
                Email (optional)
              </label>
              <input
                className="border border-gray-300 rounded-md px-2.5 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-700 flex items-center gap-1">
              <Home className="w-3 h-3 text-gray-400" />
              Address<span className="text-red-500 ml-0.5">*</span>
            </label>
            <textarea
              className={`border rounded-md px-2.5 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[60px] ${
                errors.address ? "border-red-500" : "border-gray-300"
              }`}
              value={form.address}
              onChange={(e) => updateField("address", e.target.value)}
            />
            {errors.address && (
              <p className="text-xs text-red-600 mt-0.5">{errors.address}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-700 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-gray-400" />
                City<span className="text-red-500 ml-0.5">*</span>
              </label>
              <input
                className={`border rounded-md px-2.5 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.city ? "border-red-500" : "border-gray-300"
                }`}
                value={form.city}
                onChange={(e) => updateField("city", e.target.value)}
              />
              {errors.city && (
                <p className="text-xs text-red-600 mt-0.5">{errors.city}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-700 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-gray-400" />
                State<span className="text-red-500 ml-0.5">*</span>
              </label>
              <input
                className={`border rounded-md px-2.5 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.state ? "border-red-500" : "border-gray-300"
                }`}
                value={form.state}
                onChange={(e) => updateField("state", e.target.value)}
              />
              {errors.state && (
                <p className="text-xs text-red-600 mt-0.5">{errors.state}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-700 flex items-center gap-1">
                <Pin className="w-3 h-3 text-gray-400" />
                Pincode<span className="text-red-500 ml-0.5">*</span>
              </label>
              <input
                className={`border rounded-md px-2.5 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.pincode ? "border-red-500" : "border-gray-300"
                }`}
                value={form.pincode}
                onChange={(e) => updateField("pincode", e.target.value)}
              />
              {errors.pincode && (
                <p className="text-xs text-red-600 mt-0.5">{errors.pincode}</p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <input
                id="assignToSelf"
                type="checkbox"
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                checked={form.assignToSelf}
                onChange={(e) => {
                  const value = e.target.checked;
                  updateField("assignToSelf", value);
                  if (value) {
                    // Assign to self: clear converted flag and any supervisor assignment
                    updateField("markConverted", false);
                    updateField("locationId", "");
                    updateField("supervisorId", "");
                    setSupervisors([]);
                    setSupervisorsError(null);
                  }
                }}
              />
              <label htmlFor="assignToSelf" className="text-sm text-gray-700">
                Assign to Self (skip supervisor assignment)
              </label>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="markConverted"
                type="checkbox"
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                checked={form.markConverted}
                onChange={(e) => {
                  const value = e.target.checked;
                  updateField("markConverted", value);
                  if (value) {
                    // Mark converted: clear assign-to-self and any supervisor assignment
                    updateField("assignToSelf", false);
                    updateField("locationId", "");
                    updateField("supervisorId", "");
                    setSupervisors([]);
                    setSupervisorsError(null);
                  }
                }}
              />
              <label htmlFor="markConverted" className="text-sm text-gray-700">
                Mark as Converted (updates lead status after creation)
              </label>
            </div>
          </div>

          {form.markConverted && (
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-700 flex items-center gap-1">
                Loan Type<span className="text-red-500 ml-0.5">*</span>
              </label>
              {isLoadingLoanTypes ? (
                <div className="text-xs text-gray-500">Loading loan types...</div>
              ) : loanTypesError ? (
                <div className="text-xs text-red-600">{loanTypesError}</div>
              ) : (
                <select
                  className={`border rounded-md px-2.5 py-1.5 text-sm w-full bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.selectedLoanTypeId ? "border-red-500" : "border-gray-300"
                  }`}
                  value={form.selectedLoanTypeId}
                  onChange={(e) => updateField("selectedLoanTypeId", e.target.value)}
                >
                  <option value="">Select loan type</option>
                  {loanTypes.map((lt) => (
                    <option key={lt.id} value={lt.id}>
                      {lt.name}
                    </option>
                  ))}
                </select>
              )}
              {errors.selectedLoanTypeId && (
                <p className="text-xs text-red-600 mt-0.5">{errors.selectedLoanTypeId}</p>
              )}
            </div>
          )}

          {!form.assignToSelf && !form.markConverted && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-700 flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-gray-400" />
                  Company Location<span className="text-red-500 ml-0.5">*</span>
                </label>
                {isLoadingLocations ? (
                  <div className="text-xs text-gray-500">Loading locations...</div>
                ) : locationsError ? (
                  <div className="text-xs text-red-600">{locationsError}</div>
                ) : (
                  <select
                    className={`border rounded-md px-2.5 py-1.5 text-sm w-full bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.locationId ? "border-red-500" : "border-gray-300"
                    }`}
                    value={form.locationId}
                    onChange={(e) => {
                      const value = e.target.value;
                      updateField("locationId", value);
                      updateField("supervisorId", "");
                      setSupervisors([]);
                      setSupervisorsError(null);
                      if (value) {
                        loadSupervisors(value);
                      }
                    }}
                  >
                    <option value="">Select company location</option>
                    {locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name}
                      </option>
                    ))}
                  </select>
                )}
                {errors.locationId && (
                  <p className="text-xs text-red-600 mt-0.5">{errors.locationId}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-700 flex items-center gap-1">
                  <User className="w-3 h-3 text-gray-400" />
                  Assign to Supervisor<span className="text-red-500 ml-0.5">*</span>
                </label>
                {isLoadingSupervisors ? (
                  <div className="text-xs text-gray-500">Loading supervisors...</div>
                ) : supervisorsError ? (
                  <div className="text-xs text-red-600">{supervisorsError}</div>
                ) : supervisors.length === 0 ? (
                  <div className="text-xs text-gray-500">
                    {form.locationId
                      ? "No supervisors found for this location."
                      : "Please select a location first."}
                  </div>
                ) : (
                  <select
                    className={`border rounded-md px-2.5 py-1.5 text-sm w-full bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.supervisorId ? "border-red-500" : "border-gray-300"
                    }`}
                    value={form.supervisorId}
                    onChange={(e) => {
                      const value = e.target.value;
                      updateField("supervisorId", value);
                    }}
                  >
                    <option value="">Select supervisor</option>
                    {supervisors.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name} ({user.role})
                      </option>
                    ))}
                  </select>
                )}
                {errors.supervisorId && (
                  <p className="text-xs text-red-600 mt-0.5">{errors.supervisorId}</p>
                )}
              </div>
            </>
          )}

          {!form.assignToSelf && !form.markConverted && (
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-700 flex items-center gap-1">
                <ClipboardList className="w-3 h-3 text-gray-400" />
                Note for Supervisor (optional)
              </label>
              <textarea
                className="border border-gray-300 rounded-md px-2.5 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[70px]"
                value={form.note}
                onChange={(e) => updateField("note", e.target.value)}
              />
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <Button type="submit" size="sm" disabled={isSubmitting} isLoading={isSubmitting}>
              Create Lead
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
