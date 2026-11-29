import { useEffect, useState } from "react";
import {
  MoreVertical,
  Trash2,
  UserPlus,
  X,
  Search,
  Users,
  Loader2,
  Shield,
  Crown,
  User,
  Edit,
} from "lucide-react";

import { useTheme } from "../../context/ThemeContext";

const API_URL = "http://localhost:5000";
const MAX_MEMBERS = 10;

function Team() {
  const { darkMode } = useTheme();

  // ==========================================
  // STATES
  // ==========================================

  const [search, setSearch] = useState("");

  const [members, setMembers] = useState([]);

  const [currentUser, setCurrentUser] = useState(null);

  const [currentUserRole, setCurrentUserRole] =
    useState("");

  const [teamName, setTeamName] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  // Invite states
  const [showInvite, setShowInvite] =
    useState(false);

  const [inviteName, setInviteName] =
    useState("");

  const [inviteEmail, setInviteEmail] =
    useState("");

  const [inviteRole, setInviteRole] =
    useState("Member");

  const [inviteLoading, setInviteLoading] =
    useState(false);

  // Edit role states
  const [showEdit, setShowEdit] =
    useState(false);

  const [selectedMember, setSelectedMember] =
    useState(null);

  const [editRole, setEditRole] =
    useState("Member");

  const [editLoading, setEditLoading] =
    useState(false);

  // Delete
  const [deleteLoading, setDeleteLoading] =
    useState(null);

  // Action Menu
  const [openMenu, setOpenMenu] =
    useState(null);

  // ==========================================
  // TOKEN
  // ==========================================

  const getToken = () => {
    return localStorage.getItem(
      "neurodesk-token"
    );
  };

  // ==========================================
  // GET MEMBER ID
  // MongoDB returns _id
  // Some responses may return id
  // ==========================================

  const getMemberId = (member) => {
    return (
      member?._id ||
      member?.id ||
      null
    );
  };

  // ==========================================
  // API HEADERS
  // ==========================================

  const getAuthHeaders = () => {
    const token = getToken();

    return {
      Authorization: `Bearer ${token}`,
    };
  };

  // ==========================================
  // FETCH CURRENT USER
  // ==========================================

  const fetchCurrentUser = async () => {
    try {
      const token = getToken();

      if (!token) {
        throw new Error(
          "Please login first."
        );
      }

      const response = await fetch(
        `${API_URL}/api/auth/me`,
        {
          headers: getAuthHeaders(),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error ||
          "Authentication failed."
        );
      }

      setCurrentUser(
        data.user
      );

    } catch (err) {
      console.error(
        "Current user error:",
        err
      );

      setError(
        err.message ||
        "Failed to load current user."
      );
    }
  };

  // ==========================================
  // FETCH TEAM
  // ==========================================

  const fetchTeam = async () => {
    try {
      setError("");

      const token = getToken();

      if (!token) {
        throw new Error(
          "Please login first."
        );
      }

      const response = await fetch(
        `${API_URL}/api/team`,
        {
          headers: getAuthHeaders(),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error ||
          "Failed to load team."
        );
      }

      const team =
        data.team || {};

      setMembers(
        team.members || []
      );

      setTeamName(
        team.name || ""
      );

      setCurrentUserRole(
        team.currentUserRole || ""
      );

    } catch (err) {
      console.error(
        "Team error:",
        err
      );

      setError(
        err.message ||
        "Failed to load team."
      );

    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // LOAD DATA
  // ==========================================

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);

      await Promise.all([
        fetchCurrentUser(),
        fetchTeam(),
      ]);
    };

    loadData();
  }, []);

  // ==========================================
  // PERMISSIONS
  // Prefer team role
  // ==========================================

  const actualRole =
    currentUserRole ||
    currentUser?.role ||
    "";

  const isOwner =
    actualRole === "Owner";

  const isAdmin =
    actualRole === "Admin";

  const canManageMembers =
    isOwner || isAdmin;

  // ==========================================
  // TEAM STATS
  // ==========================================

  const totalMembers =
    members.length;

  const teamFull =
    totalMembers >=
    MAX_MEMBERS;

  const activeMembers =
    members.filter(
      (member) =>
        member.status === "Active"
    ).length;

  const pendingMembers =
    members.filter(
      (member) =>
        member.status === "Pending"
    ).length;

  const adminMembers =
    members.filter(
      (member) =>
        member.role === "Admin"
    ).length;

  // ==========================================
  // SEARCH
  // ==========================================

  const filteredMembers =
    members.filter((member) => {
      const text = `
        ${member.name || ""}
        ${member.email || ""}
        ${member.role || ""}
      `
        .toLowerCase();

      return text.includes(
        search.toLowerCase()
      );
    });

  // ==========================================
  // ROLE ICON
  // ==========================================

  const getRoleIcon = (role) => {
    if (role === "Owner") {
      return <Crown size={15} />;
    }

    if (role === "Admin") {
      return <Shield size={15} />;
    }

    return <User size={15} />;
  };

  // ==========================================
  // ROLE CLASS
  // ==========================================

  const getRoleClass = (role) => {
    if (role === "Owner") {
      return "bg-yellow-500/20 text-yellow-400";
    }

    if (role === "Admin") {
      return "bg-purple-500/20 text-purple-400";
    }

    return darkMode
      ? "bg-slate-800 text-slate-300"
      : "bg-slate-100 text-slate-700";
  };

  // ==========================================
  // CHECK IF MEMBER IS CURRENT USER
  // ==========================================

  const isCurrentUserMember =
    (member) => {
      if (!currentUser) {
        return false;
      }

      const memberUserId =
        member.user?._id ||
        member.user?.id ||
        member.user;

      const currentUserId =
        currentUser._id ||
        currentUser.id;

      if (
        !memberUserId ||
        !currentUserId
      ) {
        return false;
      }

      return (
        memberUserId.toString() ===
        currentUserId.toString()
      );
    };

  // ==========================================
  // EDIT PERMISSION
  // Backend allows:
  // Only OWNER changes role
  // ==========================================

  const canEditMember = (member) => {
    if (!isOwner) {
      return false;
    }

    if (member.role === "Owner") {
      return false;
    }

    return true;
  };

  // ==========================================
  // DELETE PERMISSION
  // Backend:
  // Owner -> Admin + Member
  // Admin -> Member only
  // ==========================================

  const canDeleteMember = (member) => {
    if (!currentUser) {
      return false;
    }

    if (
      member.role === "Owner"
    ) {
      return false;
    }

    if (
      isCurrentUserMember(member)
    ) {
      return false;
    }

    if (isOwner) {
      return true;
    }

    if (
      isAdmin &&
      member.role === "Member"
    ) {
      return true;
    }

    return false;
  };

  // ==========================================
  // INVITE MEMBER
  // Backend route:
  // POST /api/team
  // Requires name + email
  // ==========================================

  const inviteMember = async () => {
    if (!canManageMembers) {
      alert(
        "Only Owner or Admin can add members."
      );
      return;
    }

    if (teamFull) {
      alert(
        `Team is full. Maximum ${MAX_MEMBERS} members allowed.`
      );
      return;
    }

    if (!inviteName.trim()) {
      alert(
        "Please enter member name."
      );
      return;
    }

    if (!inviteEmail.trim()) {
      alert(
        "Please enter email address."
      );
      return;
    }

    try {
      setInviteLoading(true);

      const token = getToken();

      if (!token) {
        throw new Error(
          "Please login again."
        );
      }

      const response = await fetch(
        `${API_URL}/api/team`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${token}`,
          },

          body: JSON.stringify({
            name:
              inviteName.trim(),

            email:
              inviteEmail
                .trim()
                .toLowerCase(),

            role:
              isOwner &&
              inviteRole === "Admin"
                ? "Admin"
                : "Member",
          }),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error ||
          "Failed to add member."
        );
      }

      // Refresh from backend
      await fetchTeam();

      setInviteName("");
      setInviteEmail("");
      setInviteRole("Member");

      setShowInvite(false);

      alert(
        data.message ||
        "Member added successfully."
      );

    } catch (err) {
      console.error(
        "Invite error:",
        err
      );

      alert(
        err.message ||
        "Failed to add member."
      );

    } finally {
      setInviteLoading(false);
    }
  };

  // ==========================================
  // OPEN EDIT ROLE
  // ==========================================

  const openEdit = (member) => {
    if (!canEditMember(member)) {
      alert(
        "Only Owner can change member roles."
      );
      return;
    }

    setSelectedMember(member);

    setEditRole(
      member.role === "Admin"
        ? "Admin"
        : "Member"
    );

    setShowEdit(true);

    setOpenMenu(null);
  };

  // ==========================================
  // UPDATE MEMBER ROLE
  // Backend:
  // PUT /api/team/:memberId/role
  // ==========================================

  const updateMemberRole =
    async () => {
      if (!selectedMember) {
        return;
      }

      const memberId =
        getMemberId(
          selectedMember
        );

      if (!memberId) {
        alert(
          "Member ID not found."
        );
        return;
      }

      if (
        selectedMember.role ===
        "Owner"
      ) {
        alert(
          "Owner role cannot be changed."
        );
        return;
      }

      try {
        setEditLoading(true);

        const token =
          getToken();

        const response =
          await fetch(
            `${API_URL}/api/team/${memberId}/role`,
            {
              method: "PUT",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${token}`,
              },

              body: JSON.stringify({
                role: editRole,
              }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data?.error ||
            "Failed to update role."
          );
        }

        await fetchTeam();

        setShowEdit(false);

        setSelectedMember(null);

        setEditRole("Member");

        alert(
          "Member role updated successfully."
        );

      } catch (err) {
        console.error(
          "Role update error:",
          err
        );

        alert(
          err.message ||
          "Failed to update role."
        );

      } finally {
        setEditLoading(false);
      }
    };

  // ==========================================
  // DELETE MEMBER
  // Backend:
  // DELETE /api/team/:memberId
  // ==========================================

  const deleteMember =
    async (member) => {
      if (!canDeleteMember(member)) {
        alert(
          "You don't have permission to remove this member."
        );
        return;
      }

      const memberId =
        getMemberId(member);

      if (!memberId) {
        alert(
          "Member ID not found."
        );
        return;
      }

      const confirmed =
        window.confirm(
          `Are you sure you want to remove ${member.name} from the team?`
        );

      if (!confirmed) {
        return;
      }

      try {
        setDeleteLoading(
          memberId
        );

        const token =
          getToken();

        const response =
          await fetch(
            `${API_URL}/api/team/${memberId}`,
            {
              method: "DELETE",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data?.error ||
            "Failed to remove member."
          );
        }

        setMembers((prev) =>
          prev.filter((item) =>
            getMemberId(item) !==
            memberId
          )
        );

        setOpenMenu(null);

        alert(
          "Member removed successfully."
        );

      } catch (err) {
        console.error(
          "Delete error:",
          err
        );

        alert(
          err.message ||
          "Failed to remove member."
        );

      } finally {
        setDeleteLoading(null);
      }
    };

  // ==========================================
  // CLOSE EDIT
  // ==========================================

  const closeEdit = () => {
    setShowEdit(false);

    setSelectedMember(null);

    setEditRole("Member");
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          darkMode
            ? "bg-slate-950 text-white"
            : "bg-slate-100 text-slate-900"
        }`}
      >
        <div className="flex items-center gap-3 text-cyan-500">

          <Loader2
            size={28}
            className="animate-spin"
          />

          <span className="font-medium">
            Loading team...
          </span>

        </div>
      </div>
    );
  }

  // ==========================================
  // UI
  // ==========================================

  return (
    <div
      className={`min-h-screen p-5 md:p-10 transition-colors duration-300 ${
        darkMode
          ? "bg-slate-950 text-white"
          : "bg-slate-100 text-slate-900"
      }`}
    >

      {/* HEADER */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-8">

        <div>

          <div className="flex items-center gap-3">

            <div className="w-12 h-12 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <Users size={26} />
            </div>

            <div>

              <p className="text-cyan-400 font-semibold text-sm">
                NEURODESK AI
              </p>

              <h1 className="text-3xl md:text-4xl font-bold">
                Team Workspace
              </h1>

            </div>

          </div>

          <p
            className={`mt-3 ${
              darkMode
                ? "text-slate-400"
                : "text-slate-500"
            }`}
          >
            {teamName
              ? `${teamName} • Manage your team members and permissions.`
              : "Manage your team members and permissions."}
          </p>

        </div>

        {canManageMembers && (

          <button
            onClick={() => {
              if (teamFull) {
                alert(
                  `Team is full. Maximum ${MAX_MEMBERS} members allowed.`
                );

                return;
              }

              setShowInvite(true);
            }}
            disabled={teamFull}
            className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-white transition ${
              teamFull
                ? "bg-slate-600 cursor-not-allowed opacity-60"
                : "bg-cyan-500 hover:bg-cyan-600"
            }`}
          >

            <UserPlus size={19} />

            {teamFull
              ? "Team Full"
              : "Add Member"}

          </button>

        )}

      </div>

      {/* ERROR */}

      {error && (

        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 mb-6 flex justify-between gap-4">

          <span>
            {error}
          </span>

          <button
            onClick={() => {
              setError("");
              setLoading(true);

              Promise.all([
                fetchCurrentUser(),
                fetchTeam(),
              ]);
            }}
            className="text-sm underline"
          >
            Retry
          </button>

        </div>

      )}

      {/* CURRENT USER */}

      {currentUser && (

        <div
          className={`rounded-2xl p-5 mb-8 flex items-center gap-4 border ${
            darkMode
              ? "bg-cyan-500/10 border-cyan-500/20"
              : "bg-cyan-50 border-cyan-200"
          }`}
        >

          <div className="w-12 h-12 rounded-full bg-cyan-500 text-white flex items-center justify-center font-bold text-lg">

            {currentUser.avatar ||
              currentUser.name
                ?.charAt(0)
                ?.toUpperCase()}

          </div>

          <div>

            <p className="text-sm text-slate-400">
              Logged in as
            </p>

            <p className="font-semibold">
              {currentUser.name}
            </p>

            <div className="flex items-center gap-1 text-cyan-400 text-sm mt-1">

              {getRoleIcon(
                actualRole
              )}

              <span>
                {actualRole || "Member"}
              </span>

            </div>

          </div>

        </div>

      )}

      {/* TEAM CAPACITY */}

      <div
        className={`rounded-2xl border p-5 mb-6 ${
          darkMode
            ? "bg-slate-900 border-slate-800"
            : "bg-white border-slate-200"
        }`}
      >

        <div className="flex items-center justify-between mb-3">

          <div>

            <h2 className="font-bold text-lg">
              Team Capacity
            </h2>

            <p className="text-sm text-slate-500">
              Maximum {MAX_MEMBERS} members including Owner
            </p>

          </div>

          <div className="text-right">

            <p className="text-2xl font-bold text-cyan-400">
              {totalMembers} / {MAX_MEMBERS}
            </p>

            <p className="text-xs text-slate-500">
              {Math.max(
                MAX_MEMBERS - totalMembers,
                0
              )} slots remaining
            </p>

          </div>

        </div>

        <div
          className={`w-full h-3 rounded-full overflow-hidden ${
            darkMode
              ? "bg-slate-800"
              : "bg-slate-200"
          }`}
        >

          <div
            className={`h-full rounded-full transition-all duration-500 ${
              teamFull
                ? "bg-red-500"
                : "bg-cyan-500"
            }`}
            style={{
              width: `${
                Math.min(
                  (totalMembers /
                    MAX_MEMBERS) *
                    100,
                  100
                )
              }%`,
            }}
          />

        </div>

      </div>

      {/* STATS */}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

        <StatCard
          title="Total Members"
          value={totalMembers}
          darkMode={darkMode}
        />

        <StatCard
          title="Active"
          value={activeMembers}
          valueClass="text-emerald-400"
          darkMode={darkMode}
        />

        <StatCard
          title="Pending"
          value={pendingMembers}
          valueClass="text-yellow-400"
          darkMode={darkMode}
        />

        <StatCard
          title="Admins"
          value={adminMembers}
          valueClass="text-purple-400"
          darkMode={darkMode}
        />

      </div>

      {/* SEARCH */}

      <div
        className={`rounded-2xl border p-5 mb-6 ${
          darkMode
            ? "bg-slate-900 border-slate-800"
            : "bg-white border-slate-200"
        }`}
      >

        <div className="relative">

          <Search
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            type="text"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            placeholder="Search team members..."
            className={`w-full rounded-xl pl-12 pr-5 py-3 outline-none border ${
              darkMode
                ? "bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-cyan-500"
                : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-cyan-500"
            }`}
          />

        </div>

      </div>

      {/* MEMBERS */}

      <div
        className={`rounded-2xl border overflow-visible ${
          darkMode
            ? "bg-slate-900 border-slate-800"
            : "bg-white border-slate-200"
        }`}
      >

        {/* TABLE HEADER */}

        <div
          className={`hidden md:grid grid-cols-4 gap-4 px-6 py-4 border-b text-sm ${
            darkMode
              ? "border-slate-800 text-slate-400"
              : "border-slate-200 text-slate-500"
          }`}
        >

          <span>
            Member
          </span>

          <span>
            Role
          </span>

          <span>
            Status
          </span>

          <span>
            Action
          </span>

        </div>

        {/* MEMBER LIST */}

        {filteredMembers.map(
          (member, index) => {
            const memberId =
              getMemberId(member) ||
              `member-${index}`;

            return (

              <div
                key={memberId}
                className={`grid grid-cols-1 md:grid-cols-4 gap-4 px-6 py-5 border-b last:border-b-0 transition ${
                  darkMode
                    ? "border-slate-800 hover:bg-slate-800/40"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >

                {/* MEMBER */}

                <div className="flex items-center gap-4">

                  <div
                    className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center font-bold ${
                      member.role === "Owner"
                        ? "bg-yellow-500 text-white"
                        : member.role ===
                          "Admin"
                        ? "bg-purple-500 text-white"
                        : "bg-slate-700 text-white"
                    }`}
                  >

                    {member.avatar ||
                      member.name
                        ?.charAt(0)
                        ?.toUpperCase() ||
                      "?"}

                  </div>

                  <div className="min-w-0">

                    <div className="flex items-center gap-2">

                      <p className="font-semibold truncate">
                        {member.name ||
                          "Unknown User"}
                      </p>

                      {member.role ===
                        "Owner" && (
                        <Crown
                          size={16}
                          className="text-yellow-400"
                        />
                      )}

                      {member.role ===
                        "Admin" && (
                        <Shield
                          size={15}
                          className="text-purple-400"
                        />
                      )}

                    </div>

                    <p className="text-sm text-slate-500 truncate">
                      {member.email}
                    </p>

                  </div>

                </div>

                {/* ROLE */}

                <div className="flex items-center">

                  <span
                    className={`flex items-center gap-2 px-3 py-1 rounded-lg text-sm ${getRoleClass(
                      member.role
                    )}`}
                  >

                    {getRoleIcon(
                      member.role
                    )}

                    {member.role ||
                      "Member"}

                  </span>

                </div>

                {/* STATUS */}

                <div className="flex items-center">

                  <span
                    className={`text-sm ${
                      member.status ===
                      "Active"
                        ? "text-emerald-400"
                        : member.status ===
                          "Pending"
                        ? "text-yellow-400"
                        : "text-slate-500"
                    }`}
                  >

                    ●{" "}

                    {member.status ||
                      "Active"}

                  </span>

                </div>

                {/* ACTION */}

                <div className="flex items-center">

                  {canEditMember(member) ||
                  canDeleteMember(
                    member
                  ) ? (

                    <div className="relative">

                      <button
                        onClick={() =>
                          setOpenMenu(
                            openMenu ===
                              memberId
                              ? null
                              : memberId
                          )
                        }
                        className={`p-2 rounded-lg transition ${
                          darkMode
                            ? "text-slate-400 hover:text-white hover:bg-slate-800"
                            : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                        }`}
                      >

                        <MoreVertical
                          size={20}
                        />

                      </button>

                      {openMenu ===
                        memberId && (

                        <div
                          className={`absolute right-0 top-10 w-44 rounded-xl shadow-2xl z-50 overflow-hidden border ${
                            darkMode
                              ? "bg-slate-800 border-slate-700"
                              : "bg-white border-slate-200"
                          }`}
                        >

                          {/* EDIT ROLE */}

                          {canEditMember(
                            member
                          ) && (

                            <button
                              onClick={() =>
                                openEdit(
                                  member
                                )
                              }
                              className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition ${
                                darkMode
                                  ? "text-white hover:bg-slate-700"
                                  : "text-slate-700 hover:bg-slate-100"
                              }`}
                            >

                              <Edit
                                size={16}
                              />

                              Change Role

                            </button>

                          )}

                          {/* REMOVE */}

                          {canDeleteMember(
                            member
                          ) && (

                            <button
                              onClick={() =>
                                deleteMember(
                                  member
                                )
                              }
                              disabled={
                                deleteLoading ===
                                memberId
                              }
                              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 transition disabled:opacity-50"
                            >

                              {deleteLoading ===
                              memberId ? (

                                <Loader2
                                  size={16}
                                  className="animate-spin"
                                />

                              ) : (

                                <Trash2
                                  size={16}
                                />

                              )}

                              Remove Member

                            </button>

                          )}

                        </div>

                      )}

                    </div>

                  ) : (

                    <span className="text-xs text-slate-500">
                      View Only
                    </span>

                  )}

                </div>

              </div>

            );
          }
        )}

        {/* EMPTY */}

        {filteredMembers.length ===
          0 && (

          <div className="p-12 text-center text-slate-500">

            <Users
              size={40}
              className="mx-auto mb-3"
            />

            <p>
              {members.length === 0
                ? "No team members found."
                : "No matching members found."}
            </p>

          </div>

        )}

      </div>

      {/* INVITE MODAL */}

      {showInvite && (

        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-5 z-50">

          <div
            className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${
              darkMode
                ? "bg-slate-900 border-slate-800"
                : "bg-white border-slate-200"
            }`}
          >

            <div className="flex items-center justify-between mb-6">

              <div>

                <h2 className="text-2xl font-bold">
                  Add Team Member
                </h2>

                <p className="text-sm text-slate-400 mt-1">
                  Add a member to your workspace.
                </p>

                <p className="text-xs text-cyan-400 mt-1">
                  {totalMembers} /{" "}
                  {MAX_MEMBERS} members used
                </p>

              </div>

              <button
                onClick={() => {
                  setShowInvite(false);
                  setInviteName("");
                  setInviteEmail("");
                  setInviteRole(
                    "Member"
                  );
                }}
                className="text-slate-400 hover:text-white"
              >

                <X size={22} />

              </button>

            </div>

            {/* NAME */}

            <label className="text-sm text-slate-400">
              Member Name
            </label>

            <input
              type="text"
              value={inviteName}
              onChange={(e) =>
                setInviteName(
                  e.target.value
                )
              }
              placeholder="Enter member name"
              className={`w-full mt-2 mb-5 rounded-xl px-4 py-3 outline-none border ${
                darkMode
                  ? "bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-cyan-500"
                  : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-cyan-500"
              }`}
            />

            {/* EMAIL */}

            <label className="text-sm text-slate-400">
              Email Address
            </label>

            <input
              type="email"
              value={inviteEmail}
              onChange={(e) =>
                setInviteEmail(
                  e.target.value
                )
              }
              placeholder="member@example.com"
              className={`w-full mt-2 rounded-xl px-4 py-3 outline-none border ${
                darkMode
                  ? "bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-cyan-500"
                  : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-cyan-500"
              }`}
            />

            {/* ROLE */}

            {isOwner && (

              <>

                <label className="block text-sm text-slate-400 mt-5">
                  Role
                </label>

                <select
                  value={inviteRole}
                  onChange={(e) =>
                    setInviteRole(
                      e.target.value
                    )
                  }
                  className={`w-full mt-2 rounded-xl px-4 py-3 outline-none border ${
                    darkMode
                      ? "bg-slate-800 border-slate-700 text-white focus:border-cyan-500"
                      : "bg-slate-50 border-slate-200 text-slate-900 focus:border-cyan-500"
                  }`}
                >

                  <option value="Member">
                    Member
                  </option>

                  <option value="Admin">
                    Admin
                  </option>

                </select>

              </>

            )}

            {/* BUTTONS */}

            <div className="flex gap-3 mt-6">

              <button
                onClick={() => {
                  setShowInvite(false);
                  setInviteName("");
                  setInviteEmail("");
                  setInviteRole(
                    "Member"
                  );
                }}
                className={`flex-1 py-3 rounded-xl ${
                  darkMode
                    ? "bg-slate-800 hover:bg-slate-700"
                    : "bg-slate-100 hover:bg-slate-200"
                }`}
              >
                Cancel
              </button>

              <button
                onClick={inviteMember}
                disabled={
                  inviteLoading ||
                  !inviteName.trim() ||
                  !inviteEmail.trim() ||
                  teamFull
                }
                className="flex-1 bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
              >

                {inviteLoading && (

                  <Loader2
                    size={18}
                    className="animate-spin"
                  />

                )}

                {inviteLoading
                  ? "Adding..."
                  : "Add Member"}

              </button>

            </div>

          </div>

        </div>

      )}

      {/* EDIT ROLE MODAL */}

      {showEdit &&
        selectedMember && (

        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-5 z-50">

          <div
            className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${
              darkMode
                ? "bg-slate-900 border-slate-800"
                : "bg-white border-slate-200"
            }`}
          >

            <div className="flex items-center justify-between mb-6">

              <div>

                <h2 className="text-2xl font-bold">
                  Change Role
                </h2>

                <p className="text-sm text-slate-400 mt-1">
                  {selectedMember.name}
                </p>

              </div>

              <button
                onClick={closeEdit}
                className="text-slate-400 hover:text-white"
              >

                <X size={22} />

              </button>

            </div>

            <label className="block text-sm text-slate-400">
              Member Role
            </label>

            <select
              value={editRole}
              onChange={(e) =>
                setEditRole(
                  e.target.value
                )
              }
              className={`w-full mt-2 rounded-xl px-4 py-3 outline-none border ${
                darkMode
                  ? "bg-slate-800 border-slate-700 text-white focus:border-cyan-500"
                  : "bg-slate-50 border-slate-200 text-slate-900 focus:border-cyan-500"
              }`}
            >

              <option value="Member">
                Member
              </option>

              <option value="Admin">
                Admin
              </option>

            </select>

            <div className="flex gap-3 mt-6">

              <button
                onClick={closeEdit}
                disabled={editLoading}
                className={`flex-1 py-3 rounded-xl ${
                  darkMode
                    ? "bg-slate-800 hover:bg-slate-700"
                    : "bg-slate-100 hover:bg-slate-200"
                }`}
              >
                Cancel
              </button>

              <button
                onClick={
                  updateMemberRole
                }
                disabled={editLoading}
                className="flex-1 bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
              >

                {editLoading && (

                  <Loader2
                    size={18}
                    className="animate-spin"
                  />

                )}

                {editLoading
                  ? "Saving..."
                  : "Save Role"}

              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

// ==========================================
// STAT CARD
// ==========================================

function StatCard({
  title,
  value,
  valueClass = "",
  darkMode,
}) {
  return (
    <div
      className={`rounded-2xl border p-5 ${
        darkMode
          ? "bg-slate-900 border-slate-800"
          : "bg-white border-slate-200"
      }`}
    >

      <p
        className={
          darkMode
            ? "text-slate-400"
            : "text-slate-500"
        }
      >
        {title}
      </p>

      <h2
        className={`text-3xl font-bold mt-2 ${valueClass}`}
      >
        {value}
      </h2>

    </div>
  );
}

export default Team;