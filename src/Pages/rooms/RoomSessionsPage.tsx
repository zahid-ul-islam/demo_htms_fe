import React, { useState } from "react";
import {
  Wifi,
  Clock,
  PlayCircle,
  PauseCircle,
  StopCircle,
  XCircle,
  BedDouble,
  Tag,
} from "lucide-react";
import { useGetRoomSessions } from "../../hooks/useGetRoomSessions";
import Loading from "../../components/common/Loading";
import SimplePagination from "../../components/common/SimplePagination";
import { useManageRoomSession } from "../../hooks/useManageRoomSession";

const RoomSessionsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const limit = 10;
  const [activeTab, setActiveTab] = useState<
    "pending" | "active" | "paused" | "ended" | ""
  >("");

  const {
    data: sessions,
    loading,
    error,
    total,
    totalPages,
    refetch,
  } = useGetRoomSessions({ page, limit, status: activeTab });

  const {
    startSession,
    pauseSession,
    resumeSession,
    endSession,
    rejectSession,
    managingLoading,
    manageError,
  } = useManageRoomSession();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "paused":
        return "bg-orange-100 text-orange-700";
      case "ended":
        return "bg-gray-100 text-gray-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getCategoryBadge = (category: string) => {
    switch (category?.toLowerCase()) {
      case "suite":
        return "bg-purple-100 text-purple-700";
      case "deluxe":
        return "bg-blue-100 text-blue-700";
      case "standard":
        return "bg-teal-100 text-teal-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const tabs = [
    { id: "", label: "All Sessions" },
    { id: "active", label: "Active" },
    { id: "pending", label: "Pending Requests" },
    { id: "paused", label: "Paused" },
    { id: "ended", label: "History" },
  ];

  if (loading && !sessions)
    return <Loading message="Loading sessions..." size="large" />;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="glass-card rounded-2xl border border-white/40 p-5 md:p-6 shadow-sm">
        <h1 className="text-2xl md:text-3xl font-bold gradient-text bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-1">
          Room Sessions
        </h1>
        <p className="text-sm text-gray-600 font-medium">
          Monitor and control active room sessions
        </p>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mt-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setPage(1);
                setActiveTab(tab.id as any);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                activeTab === tab.id
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30"
                  : "bg-white/50 text-gray-600 hover:bg-white/80"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {(error || manageError) && (
        <div className="p-4 rounded-xl bg-red-50 text-red-600 border border-red-200">
          {error || manageError}
        </div>
      )}

      {/* Content */}
      <div className="glass-card rounded-2xl border border-white/40 shadow-xl overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="min-w-full">
            <thead>
              <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                <th className="py-4 px-6 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                  Room
                </th>
                <th className="py-4 px-6 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                  Status
                </th>
                <th className="py-4 px-6 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                  Timings
                </th>
                <th className="py-4 px-6 text-right text-sm font-bold text-gray-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sessions?.map((session, index) => (
                <tr
                  key={session.id}
                  className="hover:bg-blue-50/50 transition-colors duration-150"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Room Info */}
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-md flex-shrink-0">
                        <Wifi className="w-5 h-5" />
                      </div>
                      <div>
                        {/* Room name */}
                        <div className="flex items-center gap-1.5 font-bold text-gray-900">
                          <BedDouble className="w-4 h-4 text-indigo-500" />
                          {session.room?.name ??
                            `Room ${session.roomId.slice(-6)}`}
                        </div>
                        {/* Room category */}
                        {session.room?.category && (
                          <span
                            className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${getCategoryBadge(session.room.category)}`}
                          >
                            <Tag className="w-3 h-3" />
                            {session.room.category}
                          </span>
                        )}
                        {/* Session ID */}
                        <div className="text-xs text-gray-400 mt-0.5">
                          Session #{session.id.slice(-6)}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="py-4 px-6">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${getStatusColor(session.status)}`}
                    >
                      {session.status}
                    </span>
                  </td>

                  {/* Timings */}
                  <td className="py-4 px-6">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Clock className="w-3 h-3" />
                        Created: {new Date(session.createdAt).toLocaleString()}
                      </div>
                      {session.startedAt && (
                        <div className="flex items-center gap-2 text-xs text-green-600">
                          <PlayCircle className="w-3 h-3" />
                          Started:{" "}
                          {new Date(session.startedAt).toLocaleString()}
                        </div>
                      )}
                      {session.endedAt && (
                        <div className="flex items-center gap-2 text-xs text-red-600">
                          <StopCircle className="w-3 h-3" />
                          Ended: {new Date(session.endedAt).toLocaleString()}
                        </div>
                      )}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {/* Approve (pending → active) */}
                      {session.status === "pending" && (
                        <button
                          onClick={() => startSession(session.id, refetch)}
                          disabled={managingLoading === session.id}
                          className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-green-700 bg-green-50 hover:bg-green-100 border border-green-200 rounded-lg transition-colors ${managingLoading === session.id ? "opacity-50 cursor-not-allowed" : ""}`}
                          title="Approve session"
                        >
                          <PlayCircle className="w-4 h-4" />
                          Approve
                        </button>
                      )}

                      {/* Reject (pending only) */}
                      {session.status === "pending" && (
                        <button
                          onClick={() => {
                            if (
                              window.confirm(
                                `Reject session for ${session.room?.name ?? "this room"}?`,
                              )
                            ) {
                              rejectSession(session.id, refetch);
                            }
                          }}
                          disabled={managingLoading === session.id}
                          className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors ${managingLoading === session.id ? "opacity-50 cursor-not-allowed" : ""}`}
                          title="Reject session"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </button>
                      )}

                      {/* Pause (active) */}
                      {session.status === "active" && (
                        <button
                          onClick={() => pauseSession(session.id, refetch)}
                          disabled={managingLoading === session.id}
                          className={`p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors ${managingLoading === session.id ? "opacity-50 cursor-not-allowed" : ""}`}
                          title="Pause"
                        >
                          <PauseCircle className="w-5 h-5" />
                        </button>
                      )}

                      {/* Resume (paused) */}
                      {session.status === "paused" && (
                        <button
                          onClick={() => resumeSession(session.id, refetch)}
                          disabled={managingLoading === session.id}
                          className={`p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors ${managingLoading === session.id ? "opacity-50 cursor-not-allowed" : ""}`}
                          title="Resume"
                        >
                          <PlayCircle className="w-5 h-5" />
                        </button>
                      )}

                      {/* End session (active or paused) */}
                      {(session.status === "active" ||
                        session.status === "paused") && (
                        <button
                          onClick={() => {
                            if (
                              window.confirm(
                                "Are you sure you want to end this session?",
                              )
                            ) {
                              endSession(session.id, refetch);
                            }
                          }}
                          disabled={managingLoading === session.id}
                          className={`p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors ${managingLoading === session.id ? "opacity-50 cursor-not-allowed" : ""}`}
                          title="End Session"
                        >
                          <StopCircle className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && (!sessions || sessions.length === 0) && (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-gray-500">
                    No sessions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="p-4 border-t border-gray-200">
            <SimplePagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={total}
              itemsPerPage={limit}
              onPageChange={setPage}
              onItemsPerPageChange={() => {}}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default RoomSessionsPage;
