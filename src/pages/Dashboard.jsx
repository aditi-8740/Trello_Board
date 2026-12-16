import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from 'react-router-dom';
import "./Dashboard.css";

function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newBoardTitle, setNewBoardTitle] = useState("");

  async function handleLogout() {
    const { error } = await signOut();

    if (error) {
      setError(error.message);
      return;
    }

    navigate("/login", { replace: true });
  }

 async function createBoard(e) {
  e.preventDefault();

  if (!newBoardTitle.trim()) return;

  const { error } = await supabase
    .from('boards')
    .insert({
      title: newBoardTitle,
      owner_id: user.id,
    });

  if (error) {
    setError(error.message);
    return;
  }

  // Fetch updated boards
  const { data, error: fetchError } = await supabase
    .from('boards')
    .select('*');

  if (fetchError) {
    setError(fetchError.message);
    return;
  }

  setBoards(data);
  setNewBoardTitle('');
}

  useEffect(() => {
    async function fetchBoards() {
      const { data, error } = await supabase.from("boards").select("*");

      if (error) {
        setError(error.message);
      } else {
        setBoards(data);
      }

      setLoading(false);
    }

    fetchBoards();
  }, []);

  if (loading) return <p>Loading boards...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div>
      <h1>Your Boards</h1>
      <div className="dashboard-user-bar">
        <p>Welcome, {user.email}</p>
        <button
          className="dashboard-logout-button"
          type="button"
          onClick={handleLogout}
        >
          Log out
        </button>
      </div>

      <form className="create-board-form" onSubmit={createBoard}>
        <input
          className="create-board-input"
          type="text"
          placeholder="Enter board name"
          value={newBoardTitle}
          onChange={(e) => setNewBoardTitle(e.target.value)}
        />

        <button className="create-board-button" type="submit">
          Create Board
        </button>
      </form>

      {boards.length === 0 ? (
        <p>You don't have any boards yet.</p>
      ) : (
        <div className="boards-grid">
          {boards.map((board) => (
            <article className="board-card" key={board.id}
            onClick={()=> navigate(`/boards/${board.id}`)}
            >
              <h3>{board.title}</h3>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
