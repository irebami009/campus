const API = "http://localhost/campus-life-hub/campus-api/config";

export const fetchNotifications = async () => {
  const res = await fetch(`${API}/get_notifications.php`);
  return await res.json();
};

export const markAsRead = async (id) => {
  await fetch(`${API}/mark_notification_read.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
};