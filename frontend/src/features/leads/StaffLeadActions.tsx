"use client";

import { useEffect, useState } from "react";
import { Button } from "@/shared/ui/button/Button";
import { api } from "@/shared/api/api";
import { AlertCircle } from "lucide-react";

let cachedWorkLocations: WorkLocationOption[] | null = null;
let cachedWorkLocationsPromise: Promise<WorkLocationOption[]> | null = null;

interface StaffLeadActionsProps {
  leadId: string;
  leadName: string;
  primaryMobile: string;
  onActionComplete?: () => void;
}

type ActionType =
  | "add_followup"
  | "converted"
  | "postponed"
  | "field_visit"
  | "senior"
  | "supervisor";

interface WorkLocationOption {
  id: string;
  name: string;
}

interface LocationUserOption {
  id: string;
  name: string;
  role?: string | null;
}

interface LoanTypeOption {
  id: string;
  name: string;
}

export function StaffLeadActions({
  leadId,
  leadName,
  primaryMobile,
  onActionComplete,
}: StaffLeadActionsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentAction, setCurrentAction] = useState<ActionType | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Shared form fields
  const [remark, setRemark] = useState("");
  const [loanTypeId, setLoanTypeId] = useState("");

  const [reason, setReason] = useState("");
  const [dateTime, setDateTime] = useState("");

  const [workLocationId, setWorkLocationId] = useState("");
  const [userId, setUserId] = useState("");

  const [workLocations, setWorkLocations] = useState<WorkLocationOption[]>([]);
  const [users, setUsers] = useState<LocationUserOption[]>([]);
  const [isLoadingWorkLocations, setIsLoadingWorkLocations] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [loanTypes, setLoanTypes] = useState<LoanTypeOption[]>([]);
  const [isLoadingLoanTypes, setIsLoadingLoanTypes] = useState(false);

  const formatUserRole = (role?: string | null) => {
    if (!role) return "";
    const lower = role.toLowerCase();
    if (lower.includes("field")) return "Field Agent";
    if (lower.includes("senior")) return "Senior";
    return role;
  };

  const resetState = () => {
    setCurrentAction(null);
    setIsSubmitting(false);
    setError(null);
    setRemark("");
    setLoanTypeId("");
    setReason("");
    setDateTime("");
    setWorkLocationId("");
    setUserId("");
    setUsers([]);
  };

  const closeModal = () => {
    setIsOpen(false);
    resetState();
  };

  const openForAction = (action: ActionType) => {
    setCurrentAction(action);
    setError(null);
  };

  useEffect(() => {
    const needsWorkLocations = (action: ActionType | null) => {
      return action === "field_visit" || action === "senior" || action === "supervisor";
    };

    const fetchAndCacheWorkLocations = async (): Promise<WorkLocationOption[]> => {
      if (cachedWorkLocations) return cachedWorkLocations;
      if (cachedWorkLocationsPromise) return cachedWorkLocationsPromise;

      cachedWorkLocationsPromise = (async () => {
        const response = await api.get<{
          locations: { id: string; name?: string; city?: string | null; state?: string | null }[];
        }>("/leads/staff/work-locations");

        const items = response.data.locations || [];
        const mapped: WorkLocationOption[] = items.map((loc) => {
          const parts = [loc.name, loc.city, loc.state]
            .filter((p): p is string => !!p && p.trim().length > 0)
            .join(", ");
          return {
            id: loc.id,
            name: parts || loc.id,
          };
        });

        cachedWorkLocations = mapped;
        return mapped;
      })();

      try {
        return await cachedWorkLocationsPromise;
      } finally {
        cachedWorkLocationsPromise = null;
      }
    };

    const run = async () => {
      if (!isOpen) return;
      if (!needsWorkLocations(currentAction)) return;
      if (cachedWorkLocations && cachedWorkLocations.length > 0) {
        setWorkLocations(cachedWorkLocations);
        return;
      }

      setIsLoadingWorkLocations(true);
      try {
        const locations = await fetchAndCacheWorkLocations();
        setWorkLocations(locations);
      } catch (err) {
        console.error("Failed to load work locations", err);
      } finally {
        setIsLoadingWorkLocations(false);
      }
    };

    run();
  }, [isOpen, currentAction]);

  useEffect(() => {
    const fetchLoanTypes = async () => {
      // Only load when needed for the converted action
      if (!isOpen || currentAction !== "converted") return;

      setIsLoadingLoanTypes(true);
      try {
        const response = await api.get<{ items: { id: string; name: string }[] }>(
          "/loan-types"
        );
        const items = response.data.items || [];
        const mapped: LoanTypeOption[] = items.map((lt) => ({
          id: lt.id,
          name: lt.name,
        }));
        setLoanTypes(mapped);
      } catch (err) {
        console.error("Failed to load loan types", err);
      } finally {
        setIsLoadingLoanTypes(false);
      }
    };

    fetchLoanTypes();
  }, [isOpen, currentAction]);

  useEffect(() => {
    const fetchUsers = async () => {
      const needsUsers = currentAction === "field_visit" || currentAction === "senior" || currentAction === "supervisor";
      if (!isOpen || !needsUsers) return;

      if (!workLocationId) {
        setUsers([]);
        return;
      }

      setIsLoadingUsers(true);
      try {
        const response = await api.get<{
          users: { id: string; name: string; role?: any }[];
        }>("/leads/staff/users-by-location", {
          params: {
            workLocationId,
          },
        });
        const items = response.data.users || [];
        const mappedAll: LocationUserOption[] = items.map((u) => {
          let roleName: string | null = null;
          const rawRole = (u as any).role;
          if (typeof rawRole === "string") {
            roleName = rawRole;
          } else if (rawRole && typeof rawRole.name === "string") {
            roleName = rawRole.name;
          }
          return {
            id: u.id,
            name: u.name,
            role: roleName,
          };
        });
        const filtered = mappedAll.filter((u) => {
          const r = u.role?.toLowerCase() || "";

          if (currentAction === "field_visit") {
            // Only Field Agent and Senior
            return r.includes("field") || r.includes("senior");
          }

          if (currentAction === "senior") {
            // Only Senior
            return r.includes("senior");
          }

          if (currentAction === "supervisor") {
            // Only Supervisor
            return r.includes("supervisor");
          }

          // For any other action, include all
          return true;
        });
        setUsers(filtered);
      } catch (err) {
        console.error("Failed to load users for work location", err);
        setUsers([]);
      } finally {
        setIsLoadingUsers(false);
      }
    };

    fetchUsers();
  }, [workLocationId, currentAction]);

  const handleSubmit = async () => {
    if (!currentAction) return;
    setIsSubmitting(true);
    setError(null);

    try {
      if (currentAction === "add_followup") {
        if (!reason.trim() || !dateTime) {
          setError("Reason and follow-up date are required.");
          setIsSubmitting(false);
          return;
        }
        await api.post("/leads/staff/actions/add-to-followup", {
          leadId,
          reason: reason.trim(),
          followUpDate: new Date(dateTime).toISOString(),
        });
      } else if (currentAction === "converted") {
        if (!remark.trim()) {
          setError("Conversion remark is required.");
          setIsSubmitting(false);
          return;
        }
        await api.post("/leads/staff/actions/mark-converted", {
          leadId,
          remark: remark.trim(),
          loanTypeId: loanTypeId.trim() || undefined,
        });
      } else if (currentAction === "postponed") {
        if (!reason.trim() || !dateTime) {
          setError("Reason and next available date are required.");
          setIsSubmitting(false);
          return;
        }
        await api.post("/leads/staff/actions/mark-lost", {
          leadId,
          reason: reason.trim(),
          availableDate: new Date(dateTime).toISOString(),
        });
      } else {
        // Reassign variants share similar payload
        if (!workLocationId.trim() || !userId.trim() || !reason.trim() || !dateTime) {
          setError("All fields are required.");
          setIsSubmitting(false);
          return;
        }
        const baseBody = {
          leadId,
          workLocationId: workLocationId.trim(),
          reason: reason.trim(),
          assignmentDate: new Date(dateTime).toISOString(),
        };

        if (currentAction === "field_visit") {
          await api.post("/leads/staff/actions/reassign-field-visit", {
            leadId,
            workLocationId: workLocationId.trim(),
            assignedToId: userId.trim(),
            reason: reason.trim(),
            visitDate: new Date(dateTime).toISOString(),
          });
        } else if (currentAction === "senior") {
          await api.post("/leads/staff/actions/reassign-to-senior", {
            ...baseBody,
            seniorId: userId.trim(),
          });
        } else if (currentAction === "supervisor") {
          await api.post("/leads/staff/actions/reassign-to-supervisor", {
            ...baseBody,
            supervisorId: userId.trim(),
          });
        }
      }

      closeModal();
      onActionComplete?.();
    } catch (err: any) {
      console.error("Lead action failed", err);
      const message =
        err?.response?.data?.error ||
        err?.message ||
        "Something went wrong while performing this action.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderActionForm = () => {
    if (!currentAction) {
      return (
        <div className="space-y-3">
          <p className="text-sm text-gray-600">
            Choose what you want to do with this lead.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
            <Button
              variant="outline"
              size="sm"
              className="border-blue-200 text-blue-600 hover:border-blue-500 hover:bg-blue-50"
              onClick={() => openForAction("add_followup")}
            >
              Add to Follow Up
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-blue-200 text-blue-600 hover:border-blue-500 hover:bg-blue-50"
              onClick={() => openForAction("converted")}
            >
              Mark as Converted
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-blue-200 text-blue-600 hover:border-blue-500 hover:bg-blue-50"
              onClick={() => openForAction("postponed")}
            >
              Mark as Postponed
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-blue-200 text-blue-600 hover:border-blue-500 hover:bg-blue-50"
              onClick={() => openForAction("field_visit")}
            >
              Reassign for Field Visit
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-blue-200 text-blue-600 hover:border-blue-500 hover:bg-blue-50"
              onClick={() => openForAction("senior")}
            >
              Reassign to Senior
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-blue-200 text-blue-600 hover:border-blue-500 hover:bg-blue-50"
              onClick={() => openForAction("supervisor")}
            >
              Reassign to Supervisor
            </Button>
          </div>
        </div>
      );
    }

    if (currentAction === "add_followup") {
      return (
        <div className="space-y-3">
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-medium text-gray-600">
              Follow Up Reason
              <span className="text-red-500 ml-0.5">*</span>
            </label>
            <textarea
              className="border border-gray-300 rounded-md px-2.5 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[70px]"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-medium text-gray-600">
              Follow Up Date &amp; Time
              <span className="text-red-500 ml-0.5">*</span>
            </label>
            <input
              type="datetime-local"
              className="border border-gray-300 rounded-md px-2.5 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
            />
          </div>
        </div>
      );
    }

    if (currentAction === "converted") {
      return (
        <div className="space-y-3">
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-medium text-gray-600">
              Conversion Remark
              <span className="text-red-500 ml-0.5">*</span>
            </label>
            <textarea
              className="border border-gray-300 rounded-md px-2.5 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[70px]"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
            />
          </div>
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-medium text-gray-600">
              Loan Type
            </label>
            <select
              className="border border-gray-300 rounded-md px-2.5 py-1.5 text-sm w-full bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={loanTypeId}
              onChange={(e) => setLoanTypeId(e.target.value)}
            >
              <option value="">Select loan type (optional)</option>
              {loanTypes.map((lt) => (
                <option key={lt.id} value={lt.id}>
                  {lt.name}
                </option>
              ))}
              <option value="not_sure">Not sure</option>
            </select>
            {isLoadingLoanTypes && (
              <p className="text-[11px] text-gray-400">Loading loan types...</p>
            )}
          </div>
        </div>
      );
    }

    if (currentAction === "postponed") {
      return (
        <div className="space-y-3">
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-medium text-gray-600">
              Reason for Postponing
              <span className="text-red-500 ml-0.5">*</span>
            </label>
            <textarea
              className="border border-gray-300 rounded-md px-2.5 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[70px]"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-medium text-gray-600">
              Next Available Date
              <span className="text-red-500 ml-0.5">*</span>
            </label>
            <input
              type="date"
              className="border border-gray-300 rounded-md px-2.5 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
            />
          </div>
        </div>
      );
    }

    // Reassign forms
    const title =
      currentAction === "field_visit"
        ? "Reassign for Field Visit"
        : currentAction === "senior"
        ? "Reassign to Senior"
        : "Reassign to Supervisor";

    return (
      <div className="space-y-3">
        <p className="text-sm font-medium text-gray-800">{title}</p>
        <div className="space-y-3">
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-medium text-gray-600">
              Work Location
              <span className="text-red-500 ml-0.5">*</span>
            </label>
            <select
              className="border border-gray-300 rounded-md px-2.5 py-1.5 text-sm w-full bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={workLocationId}
              onChange={(e) => {
                setWorkLocationId(e.target.value);
                setUserId("");
              }}
            >
              <option value="">Select work location</option>
              {workLocations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
            {isLoadingWorkLocations && (
              <p className="text-[11px] text-gray-400">Loading locations...</p>
            )}
          </div>
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-medium text-gray-600">
              User
              <span className="text-red-500 ml-0.5">*</span>
            </label>
            <select
              className="border border-gray-300 rounded-md px-2.5 py-1.5 text-sm w-full bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              disabled={!workLocationId || isLoadingUsers}
            >
              <option value="">
                {workLocationId ? (isLoadingUsers ? "Loading users..." : "Select user") : "Select work location first"}
              </option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.role ? `${u.name} - ${formatUserRole(u.role)}` : u.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex flex-col space-y-1">
          <label className="text-xs font-medium text-gray-600">
            Reason
            <span className="text-red-500 ml-0.5">*</span>
          </label>
          <textarea
            className="border border-gray-300 rounded-md px-2.5 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[70px]"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </div>
        <div className="flex flex-col space-y-1">
          <label className="text-xs font-medium text-gray-600">
            Date & Time
            <span className="text-red-500 ml-0.5">*</span>
          </label>
          <input
            type="datetime-local"
            className="border border-gray-300 rounded-md px-2.5 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={dateTime}
            onChange={(e) => setDateTime(e.target.value)}
          />
        </div>
      </div>
    );
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="text-xs"
        onClick={() => setIsOpen(true)}
      >
        Actions
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-lg p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Lead Actions</h2>
                <p className="text-xs text-gray-600 mt-1 font-medium">
                  {leadName} {primaryMobile}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="px-2 py-1 text-xs font-medium rounded-md border border-red-200 text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                Close
              </button>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {renderActionForm()}

            {currentAction && (
              <div className="flex justify-between items-center text-[11px] text-gray-400 pt-1">
                <span>
                  These changes will update the lead status for this client.
                </span>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3">
              <Button
                variant="outline"
                size="sm"
                className="px-2 py-1 text-xs font-medium rounded-md border border-red-200 text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={closeModal}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              {currentAction && (
                <Button
                  size="sm"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  isLoading={isSubmitting}
                >
                  Confirm Action
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
