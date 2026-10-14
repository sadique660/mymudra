"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/shared/ui/button/Button";
import { RefreshCw } from "lucide-react";
import { api } from "@/shared/api/api";
import { StaffLeadActions } from "@/features/leads/StaffLeadActions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchStaffMyLeads,
  selectStaffLeads,
  selectStaffLeadsStatus,
} from "@/store/staffLeadsSlice";

interface AssignedLeadRow {
  id: string; // kept for React key and future API wiring, not shown in table
  firstName: string;
  lastName: string;
  primaryMobile: string;
  secondaryMobile?: string;
  location: string;
  status: string;
  source: string;
  assignedBy: string;
}

const truncateText = (value: string, max: number) => {
  if (!value) return "";
  if (value.length <= max) return value;
  return value.slice(0, max - 1) + "…";
};

const MOCK_ASSIGNED_LEADS: AssignedLeadRow[] = [];

export default function AssignedLeadsPage() {
  const dispatch = useAppDispatch();
  const staffLeads = useAppSelector(selectStaffLeads);
  const staffLeadsStatus = useAppSelector(selectStaffLeadsStatus);

  const [rows, setRows] = useState<AssignedLeadRow[]>(MOCK_ASSIGNED_LEADS);
  const [searchQuery, setSearchQuery] = useState("");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<AssignedLeadRow | null>(null);
  const [editFirstName, setEditFirstName] = useState("");
  const [editLastName, setEditLastName] = useState("");
  const [editPrimaryMobile, setEditPrimaryMobile] = useState("");
  const [editSecondaryMobile, setEditSecondaryMobile] = useState("");

  const isLoading = staffLeadsStatus === "loading";

  const mappedRows = useMemo(() => {
    const visibleLeads = (staffLeads || []).filter((lead) => {
      const status = (lead.status || "").toUpperCase();
      return !["FOLLOW_UP", "POSTPONED", "CONVERTED"].includes(status);
    });

    return visibleLeads.map((lead) => {
      const parts: string[] = [];
      if (lead.lastAssignedByName) parts.push(lead.lastAssignedByName);
      if (lead.lastAssignedByWorkLocation) parts.push(lead.lastAssignedByWorkLocation);
      if (lead.lastAssignedAt) {
        const d = new Date(lead.lastAssignedAt);
        parts.push(d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }));
      }
      return {
        id: lead.id,
        firstName: lead.firstName,
        lastName: lead.lastName,
        primaryMobile: lead.mobile,
        secondaryMobile: lead.secondaryMobile || undefined,
        location: truncateText(
          [lead.address, lead.city, lead.state]
            .filter((part): part is string => !!part && part.trim().length > 0)
            .join(", "),
          30
        ),
        status: lead.status,
        source: lead.sourceName || "",
        assignedBy: parts.join(" · ") || "-",
      };
    });
  }, [staffLeads]);

  const refresh = async () => {
    await dispatch(fetchStaffMyLeads({ force: true }));
  };

  useEffect(() => {
    dispatch(fetchStaffMyLeads(undefined));
  }, [dispatch]);

  useEffect(() => {
    setRows(mappedRows);
  }, [mappedRows]);

  const openEditModal = (lead: AssignedLeadRow) => {
    setEditingLead(lead);
    setEditFirstName(lead.firstName);
    setEditLastName(lead.lastName);
    setEditPrimaryMobile(lead.primaryMobile);
    setEditSecondaryMobile(lead.secondaryMobile || "");
    setIsEditOpen(true);
  };

  const closeEditModal = () => {
    setIsEditOpen(false);
    setEditingLead(null);
  };

  const saveEdit = async () => {
    if (!editingLead) return;

    try {
      // Optimistically update UI
      setRows((prev) =>
        prev.map((row) =>
          row.id === editingLead.id
            ? {
              ...row,
              firstName: editFirstName.trim(),
              lastName: editLastName.trim(),
              primaryMobile: editPrimaryMobile.trim(),
              secondaryMobile: editSecondaryMobile.trim() || undefined,
            }
            : row
        )
      );

      // Persist changes via web leads API - acutal api
      await api.put(`/leads/${editingLead.id}`, {
        firstName: editFirstName.trim(),
        lastName: editLastName.trim(),
        phone: editPrimaryMobile.trim(),
        secondaryPhone: editSecondaryMobile.trim() || undefined,
      });

      // Reload from server to stay in sync with backend formatting/status
      await dispatch(fetchStaffMyLeads({ force: true }));
    } catch (error) {
      console.error("Failed to update lead", error);
    } finally {
      closeEditModal();
    }
  };

  const filteredRows = rows.filter((lead) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;

    const name = `${lead.firstName} ${lead.lastName}`.toLowerCase();
    const primaryMobile = lead.primaryMobile.toLowerCase();
    const secondaryMobile = (lead.secondaryMobile || "").toLowerCase();
    const location = lead.location.toLowerCase();
    const status = lead.status.toLowerCase();
    const source = lead.source.toLowerCase();

    return (
      name.includes(query) ||
      primaryMobile.includes(query) ||
      secondaryMobile.includes(query) ||
      location.includes(query) ||
      status.includes(query) ||
      source.includes(query)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Assigned Leads</h1>
          <p className="text-gray-600 mt-1 text-sm">
            Leads currently assigned to you for calling and follow-ups.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, phone, location, status, source"
            className="border border-gray-300 rounded-md px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[220px]"
          />
          <Button
            variant="outline"
            leftIcon={RefreshCw}
            onClick={refresh}
            disabled={isLoading}
          >
            {isLoading ? "Refreshing..." : "Refresh"}
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase tracking-wider text-xs">
                  Name
                </th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase tracking-wider text-xs">
                  Phone
                </th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase tracking-wider text-xs">
                  Location
                </th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase tracking-wider text-xs">
                  Status
                </th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase tracking-wider text-xs">
                  Assigned By
                </th>
                <th className="px-4 py-3 text-right font-medium text-gray-500 uppercase tracking-wider text-xs">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {filteredRows.map((lead) => (
                <tr key={lead.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap text-gray-900">
                    {lead.firstName} {lead.lastName}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-700">
                    {lead.primaryMobile}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-700">
                    {lead.location}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-blue-50 text-blue-700">
                      {lead.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-600 text-xs">
                    {lead.assignedBy}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs"
                        onClick={() => openEditModal(lead)}
                      >
                        Edit
                      </Button>
                      <StaffLeadActions
                        leadId={lead.id}
                        leadName={`${lead.firstName} ${lead.lastName}`}
                        primaryMobile={lead.primaryMobile}
                        onActionComplete={() => {
                          void dispatch(fetchStaffMyLeads({ force: true }));
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
              {filteredRows.length === 0 && (
                <tr>
                  <td
                    className="px-4 py-6 text-center text-gray-500 text-sm"
                    colSpan={6}
                  >
                    No assigned leads found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isEditOpen && editingLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold text-gray-900">Edit Lead</h2>
              <button
                type="button"
                onClick={closeEditModal}
                className="px-2 py-1 text-xs font-medium rounded-md border border-red-200 text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-600">First Name</label>
                <input
                  className="border border-gray-300 rounded-md px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={editFirstName}
                  onChange={(e) => setEditFirstName(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-600">Last Name</label>
                <input
                  className="border border-gray-300 rounded-md px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={editLastName}
                  onChange={(e) => setEditLastName(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-600">Primary Mobile</label>
                <input
                  className="border border-gray-300 rounded-md px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={editPrimaryMobile}
                  onChange={(e) => setEditPrimaryMobile(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-600">Secondary Mobile (optional)</label>
                <input
                  className="border border-gray-300 rounded-md px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={editSecondaryMobile}
                  onChange={(e) => setEditSecondaryMobile(e.target.value)}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={closeEditModal}
              >
                Cancel
              </Button>
              <Button size="sm" onClick={saveEdit}>
                Save
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
