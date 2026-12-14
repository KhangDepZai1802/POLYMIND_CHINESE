type SessionForTaughtCount = {
  session_number: number;
  status: string;
  attendance_records: { status: string }[];
};

/**
 * LOP-01 có 19 buổi được xác nhận đã dạy đến hết buổi số 28. Dữ liệu cũ bị
 * thiếu trạng thái hoàn tất, nên không thể suy ra mốc này từ các row hiện có.
 * Chỉ các buổi sau mốc mới được cộng thêm, kể cả khi vừa điểm danh và chưa gửi
 * báo cáo. Khi gửi báo cáo, cùng một buổi vẫn chỉ được tính một lần.
 */
export function getTaughtSessionCount(
  classCode: string,
  sessions: SessionForTaughtCount[],
): number {
  if (classCode !== "LOP-01") {
    return sessions.filter((session) => session.status === "completed").length;
  }

  const historicalCount = 19;
  const lastHistoricalSessionNumber = 28;

  return (
    historicalCount +
    sessions.filter(
      (session) =>
        session.session_number > lastHistoricalSessionNumber &&
        session.status !== "cancelled" &&
        (session.status === "completed" ||
          session.attendance_records.some(
            (record) => record.status === "present" || record.status === "late",
          )),
    ).length
  );
}
