import { useEffect, useState } from "react";

export default function Profile() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  if (!user) {
    return <div style={{ padding: 20 }}>Kamu belum login.</div>;
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Profile</h2>
      <img
        src={user.avatar || "https://via.placeholder.com/100"}
        style={{
          width: 100,
          height: 100,
          borderRadius: 999,
          objectFit: "cover"
        }}
      />
      <p><strong>Nama:</strong> {user.name}</p>
      <p><strong>Email:</strong> {user.email}</p>
    </div>
  );
}
