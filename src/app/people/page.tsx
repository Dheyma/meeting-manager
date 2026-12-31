"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Person } from "@/lib/types";
import toast from "react-hot-toast";
import { Plus, Trash2, Pencil, X, ArrowUp, ArrowDown, KeyRound } from "lucide-react";
import { logAction } from "@/lib/log";
import { getStoredUser, isAdmin as checkIsAdmin } from "@/lib/auth";

export default function PeoplePage() {
  const [people, setPeople] = useState<Person[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [name, setName] = useState("");
  const [designation, setDesignation] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [organization, setOrganization] = useState("");
  const [newPassword, setNewPassword] = useState("1234");

  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [editName, setEditName] = useState("");
  const [editDesignation, setEditDesignation] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editOrganization, setEditOrganization] = useState("");

  const [changePwdPerson, setChangePwdPerson] = useState<Person | null>(null);
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");

  const [sortField, setSortField] = useState<keyof Person>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  useEffect(() => {
    const user = getStoredUser();
    setIsAdmin(checkIsAdmin(user));
    fetchPeople();
    const channel = supabase
      .channel("people-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "people" }, () => fetchPeople())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  async function fetchPeople() {
    const { data, error } = await supabase
      .from("people")
      .select("id, name, designation, email, phone, organization, can_login, access_all_meetings, created_at")
      .order("name");
    if (error) { toast.error("Failed to load people"); return; }
    setPeople(data || []);
  }

  async function toggleLoginAccess(person: Person) {
    if (!isAdmin) return;
    const newVal = !person.can_login;
    const { error } = await supabase
      .from("people")
      .update({ can_login: newVal })
      .eq("id", person.id);
    if (error) { toast.error("Failed to update login access"); return; }
    await logAction(
      newVal ? "Granted login access" : "Revoked login access",
      "person",
      person.name
    );
    toast.success(newVal ? `Login access granted to ${person.name}` : `Login access revoked for ${person.name}`);
    fetchPeople();
  }

  async function toggleAccessAllMeetings(person: Person) {
    if (!isAdmin) return;
    const newVal = !person.access_all_meetings;
    const { error } = await supabase
      .from("people")
      .update({ access_all_meetings: newVal })
      .eq("id", person.id);
    if (error) { toast.error("Failed to update meeting access"); return; }
    await logAction(
      newVal ? "Granted access to all meetings" : "Revoked access to all meetings",
      "person",
      person.name
    );
    toast.success(newVal ? `${person.name} can now access all meetings` : `${person.name} restricted to attended meetings only`);
    fetchPeople();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("people").insert({
      name,
      designation: designation || null,
      email: email || null,
      phone: phone || null,
      organization: organization || null,
      password: newPassword || "1234",
    });
    if (error) { toast.error(error.message); return; }
    await logAction("Added person", "person", name);
    toast.success("Person added");
    setName(""); setDesignation(""); setEmail(""); setPhone(""); setOrganization(""); setNewPassword("1234");
    setShowForm(false);
    fetchPeople();
  }

  function openEdit(person: Person) {
    setEditName(person.name);
    setEditDesignation(person.designation || "");
    setEditEmail(person.email);
    setEditPhone(person.phone || "");
    setEditOrganization(person.organization || "");
    setEditingPerson(person);
  }

  async function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingPerson) return;
    const { error } = await supabase.from("people").update({
      name: editName,
      designation: editDesignation || null,
      email: editEmail || null,
      phone: editPhone || null,
      organization: editOrganization || null,
    }).eq("id", editingPerson.id);
    if (error) { toast.error(error.message); return; }
    await logAction("Updated person details", "person", editName);
    toast.success("Person updated");
    setEditingPerson(null);
    fetchPeople();
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!changePwdPerson) return;
    if (newPwd !== confirmPwd) { toast.error("New passwords do not match"); return; }
    if (newPwd.length < 1) { toast.error("Password cannot be empty"); return; }

    const { data, error } = await supabase
      .from("people")
      .select("password")
      .eq("id", changePwdPerson.id)
      .single();

    if (error || !data) { toast.error("Could not verify current password"); return; }
    if (data.password !== currentPwd) { toast.error("Current password is incorrect"); return; }

    const { error: updateError } = await supabase
      .from("people")
      .update({ password: newPwd })
      .eq("id", changePwdPerson.id);

    if (updateError) { toast.error(updateError.message); return; }
    await logAction("Changed password", "person", changePwdPerson.name);
    toast.success("Password updated");
    setChangePwdPerson(null);
    setCurrentPwd(""); setNewPwd(""); setConfirmPwd("");
  }

  function toggleSort(field: keyof Person) {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  }

  const sortedPeople = [...people].sort((a, b) => {
    const aVal = (a[sortField] || "").toString().toLowerCase();
    const bVal = (b[sortField] || "").toString().toLowerCase();
    return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
  });

  async function handleDelete(id: string) {
    const { error } = await supabase.from("people").delete().eq("id", id);
    if (error) { toast.error("Failed to delete"); return; }
    const deleted = people.find((p) => p.id === id);
    await logAction("Deleted person", "person", deleted?.name ?? id);
    toast.success("Person removed");
    fetchPeople();
  }

  return (
    <div>
      <div className="page-title flex items-center justify-between mb-6">
        <h1 className="text-xl md:text-2xl font-bold text-gray-900">People</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-primary text-white px-3 py-2 md:px-4 rounded-lg hover:bg-primary-hover text-sm md:text-base"
        >
          <Plus size={18} />
          Add Person
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="w-full border border-gray-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Designation</label>
              <input type="text" value={designation} onChange={(e) => setDesignation(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Department / Organisation</label>
              <input type="text" value={organization} onChange={(e) => setOrganization(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Default: 1234" className="w-full border border-gray-300 rounded-lg px-3 py-2" />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button type="submit" className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-hover">Save</button>
            <button type="button" onClick={() => setShowForm(false)} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300">Cancel</button>
          </div>
        </form>
      )}

      {/* Edit Person Modal */}
      {editingPerson && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-5 w-full max-w-lg mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Edit Person</h2>
              <button onClick={() => setEditingPerson(null)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} required className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Designation</label>
                <input type="text" value={editDesignation} onChange={(e) => setEditDesignation(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department / Organisation</label>
                <input type="text" value={editOrganization} onChange={(e) => setEditOrganization(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input type="tel" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary-hover">Save Changes</button>
                <button type="button" onClick={() => setEditingPerson(null)} className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {changePwdPerson && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-5 w-full max-w-sm mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Change Password</h2>
              <button onClick={() => { setChangePwdPerson(null); setCurrentPwd(""); setNewPwd(""); setConfirmPwd(""); }} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <p className="text-sm text-gray-500 mb-4">Changing password for <span className="font-medium text-gray-800">{changePwdPerson.name}</span></p>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                <input type="password" value={currentPwd} onChange={(e) => setCurrentPwd(e.target.value)} required placeholder="Enter current password" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                <input type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} required placeholder="Enter new password" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                <input type="password" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} required placeholder="Re-enter new password" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="submit" className="bg-primary text-white px-5 py-2 rounded-lg hover:bg-primary-hover text-sm">Update Password</button>
                <button type="button" onClick={() => { setChangePwdPerson(null); setCurrentPwd(""); setNewPwd(""); setConfirmPwd(""); }} className="bg-gray-200 text-gray-700 px-5 py-2 rounded-lg hover:bg-gray-300 text-sm">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <p className="text-sm text-gray-500 italic mb-3">(Default password is 1234 until user changes it to a custom one)</p>
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Sl #</th>
              {([
                ["name", "Name"],
                ["designation", "Designation"],
                ["organization", "Department / Organisation"],
                ["email", "Email"],
                ["phone", "Phone Number"],
              ] as [keyof Person, string][]).map(([field, label]) => (
                <th key={field} onClick={() => toggleSort(field)} className="text-left px-6 py-3 text-sm font-medium text-gray-500 cursor-pointer hover:text-gray-900 select-none">
                  <div className="flex items-center justify-center gap-1">
                    {label}
                    {sortField === field && (sortDir === "asc" ? <ArrowUp size={14} /> : <ArrowDown size={14} />)}
                  </div>
                </th>
              ))}
              <th className="text-center px-6 py-3 text-sm font-medium text-gray-500">Login Access</th>
              <th className="text-center px-6 py-3 text-sm font-medium text-gray-500">Access to All Meetings</th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {sortedPeople.map((person, index) => (
              <tr key={person.id}>
                <td className="px-6 py-4 text-sm text-gray-500">{index + 1}</td>
                <td className="px-6 py-4 text-sm text-gray-900">{person.name}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{person.designation || "—"}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{person.organization || "—"}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{person.email}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{person.phone || "—"}</td>
                <td className="px-6 py-4 text-center">
                  <input
                    type="checkbox"
                    checked={!!person.can_login}
                    onChange={() => toggleLoginAccess(person)}
                    disabled={!isAdmin}
                    title={isAdmin ? (person.can_login ? "Revoke login access" : "Grant login access") : "Only the system administrator can change login access"}
                    className={`w-4 h-4 rounded ${isAdmin ? "cursor-pointer accent-primary" : "cursor-not-allowed opacity-40"}`}
                  />
                </td>
                <td className="px-6 py-4 text-center">
                  <input
                    type="checkbox"
                    checked={!!person.access_all_meetings}
                    onChange={() => toggleAccessAllMeetings(person)}
                    disabled={!isAdmin}
                    title={isAdmin ? (person.access_all_meetings ? "Restrict to attended meetings only" : "Grant access to all meetings") : "Only the system administrator can change meeting access"}
                    className={`w-4 h-4 rounded ${isAdmin ? "cursor-pointer accent-primary" : "cursor-not-allowed opacity-40"}`}
                  />
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => openEdit(person)} className="text-gray-400 hover:text-link" title="Edit">
                      <Pencil size={16} />
                    </button>
                    <button onClick={() => { setChangePwdPerson(person); setCurrentPwd(""); setNewPwd(""); setConfirmPwd(""); }} className="text-gray-400 hover:text-yellow-600" title="Change Password">
                      <KeyRound size={16} />
                    </button>
                    <button
                      onClick={() => isAdmin && handleDelete(person.id)}
                      disabled={!isAdmin}
                      title={isAdmin ? "Delete person" : "Only the system administrator can delete a person"}
                      className={`${isAdmin ? "text-gray-400 hover:text-red-600 cursor-pointer" : "text-gray-200 cursor-not-allowed"}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {people.length === 0 && (
              <tr>
                <td colSpan={9} className="px-6 py-8 text-center text-gray-500">
                  No people added yet. Click &quot;Add Person&quot; to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
