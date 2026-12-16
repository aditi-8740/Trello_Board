import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import editCardIcon from "../assets/edit_icon.svg";
import deleteCardIcon from "../assets/delete_icon.svg";
import "./BoardPage.css";
import { useAuth } from "../context/AuthContext";

function BoardPage() {
  const { boardId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [userRole, setUserRole] = useState(null);
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [newMemberRole, setNewMemberRole] = useState("member");
  const [members, setMembers] = useState([]);
  const [board, setBoard] = useState(null);
  const [lists, setLists] = useState([]);
  const [newListTitle, setNewListTitle] = useState("");
  const [isCreatingList, setIsCreatingList] = useState(false);
  const [cards, setCards] = useState([]);
  const [newCardTitle, setNewCardTitle] = useState("");
  const [activeListId, setActiveListId] = useState(null);
  const [editingCardId, setEditingCardId] = useState(null);
  const [editedTitle, setEditedTitle] = useState("");
  const [draggedCardId, setDraggedCardId] = useState(null);
  const canEdit = userRole === "owner" || userRole === "member";
  const isOwner = userRole === "owner";
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function createList(e) {
    e.preventDefault();

    if (!newListTitle.trim()) return;

    const { data, error } = await supabase
      .from("lists")
      .insert({
        title: newListTitle,
        board_id: boardId,
        position: lists.length,
      })
      .select()
      .single();

    if (error) {
      setError(error.message);
      return;
    }

    setLists((prevLists) => [...prevLists, data]);
    setNewListTitle("");
    setIsCreatingList(false);
  }

  async function createCard(e) {
    e.preventDefault();

    if (!newCardTitle.trim() || !activeListId) return;

    const listCards = cards.filter((card) => card.list_id === activeListId);

    const { data, error } = await supabase
      .from("cards")
      .insert({
        title: newCardTitle,
        list_id: activeListId,
        position: listCards.length,
      })
      .select()
      .single();

    if (error) {
      setError(error.message);
      return;
    }

    setCards((prevCards) => [...prevCards, data]);
    setNewCardTitle("");
    setActiveListId(null);
  }

  async function deleteCard(cardId) {
    const { error } = await supabase.from("cards").delete().eq("id", cardId);

    if (error) {
      setError(error.message);
      return;
    }

    setCards((prevCards) => prevCards.filter((card) => card.id !== cardId));
  }

  async function updateCard(cardId) {
    if (!editedTitle.trim()) return;

    const { error } = await supabase
      .from("cards")
      .update({ title: editedTitle })
      .eq("id", cardId);

    if (error) {
      setError(error.message);
      return;
    }

    setCards((prevCards) =>
      prevCards.map((card) =>
        card.id === cardId ? { ...card, title: editedTitle } : card,
      ),
    );

    setEditingCardId(null);
    setEditedTitle("");
  }

  async function moveCard(targetListId) {
    if (!draggedCardId) return;

    const draggedCard = cards.find((card) => card.id === draggedCardId);

    if (!draggedCard || draggedCard.list_id === targetListId) {
      setDraggedCardId(null);
      return;
    }

    const targetCards = cards.filter((card) => card.list_id === targetListId);

    const newPosition = targetCards.length;

    const { error } = await supabase
      .from("cards")
      .update({
        list_id: targetListId,
        position: newPosition,
      })
      .eq("id", draggedCardId);

    if (error) {
      setError(error.message);
      setDraggedCardId(null);
      return;
    }

    setCards((prevCards) =>
      prevCards.map((card) =>
        card.id === draggedCardId
          ? {
              ...card,
              list_id: targetListId,
              position: newPosition,
            }
          : card,
      ),
    );

    setDraggedCardId(null);
  }

  async function addMember(e) {
  e.preventDefault();

  const { error } = await supabase.rpc("add_board_member_by_email", {
    _board_id: boardId,
    _email: newMemberEmail,
    _role: newMemberRole,
  });

  if (error) {
    setError(error.message);
    return;
  }

  // Fetch updated members with their emails
  const { data, error: fetchError } = await supabase.rpc(
    "get_board_members_with_emails",
    {
      _board_id: boardId,
    }
  );

  if (fetchError) {
    setError(fetchError.message);
    return;
  }

  setMembers(data);
  setNewMemberEmail("");
}

  useEffect(() => {
    async function fetchBoard() {
      const { data, error } = await supabase
        .from("boards")
        .select("*")
        .eq("id", boardId)
        .single();

      if (error) {
        setError(error.message);
      } else {
        setBoard(data);

        const { data: listsData, error: listsError } = await supabase
          .from("lists")
          .select("*")
          .eq("board_id", boardId)
          .order("position");

        if (listsError) {
          setError(listsError.message);
        } else {
          setLists(listsData);

          const { data: cardsData, error: cardsError } = await supabase
            .from("cards")
            .select("*")
            .in(
              "list_id",
              listsData.map((list) => list.id),
            )
            .order("position");

          if (cardsError) {
            setError(cardsError.message);
          } else {
            setCards(cardsData);
          }
        }
      }

      const { data: membership, error: membershipError } = await supabase
        .from("board_members")
        .select("role")
        .eq("board_id", boardId)
        .eq("user_id", user.id)
        .single();

      if (membershipError) {
        setError(membershipError.message);
        return;
      }

      setUserRole(membership.role);

      const { data: membersData, error: membersError } = await supabase.rpc(
        "get_board_members_with_emails",
        {
          _board_id: boardId,
        },
      );

      if (membersError) {
        setError(membersError.message);
        return;
      }

      setMembers(membersData);
      setLoading(false);
    }

    fetchBoard();
  }, [boardId]);

  if (loading) return <p>Loading board...</p>;
  if (error) return <p>{error}</p>;

  return (
    <main className="board-page">
      <button onClick={() => navigate("/")}>Back to Dashboard</button>

      <h1>{board.title}</h1>
      {isOwner && (
        <section className="members-area">
          <div className="member-management">
            <h3>Manage Members</h3>

            <form className="member-form" onSubmit={addMember}>
              <input
                type="email"
                value={newMemberEmail}
                onChange={(e) => setNewMemberEmail(e.target.value)}
                placeholder="Enter registered user's email"
                required
              />

              <select
                value={newMemberRole}
                onChange={(e) => setNewMemberRole(e.target.value)}
              >
                <option value="member">Member</option>
                <option value="viewer">Viewer</option>
              </select>

              <button type="submit">Add Member</button>
            </form>
          </div>

          <div className="member-list">
            {members.map((member) => (
              <p key={member.id}>
                {member.email} — {member.role}
              </p>
            ))}
          </div>
        </section>
      )}
      <div className="lists-row">
        {lists.map((list) => (
          <section
            className="list-column"
            key={list.id}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => moveCard(list.id)}
          >
            <h3>{list.title}</h3>

            {cards
              .filter((card) => card.list_id === list.id)
              .map((card) => (
                <div
                  className="task-card"
                  key={card.id}
                  draggable={canEdit}
                  onDragStart={() => {
                    if (canEdit) setDraggedCardId(card.id);
                  }}
                  onDragEnd={() => setDraggedCardId(null)}
                >
                  {canEdit && editingCardId === card.id ? (
                    <>
                      <input
                        value={editedTitle}
                        onChange={(e) => setEditedTitle(e.target.value)}
                      />

                      <button onClick={() => updateCard(card.id)}>Save</button>

                      <button onClick={() => setEditingCardId(null)}>
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <span>{card.title}</span>

                      {canEdit && (
                        <>
                          <button
                            aria-label="Edit card"
                            className="card-action-button edit-card-button"
                            type="button"
                            onClick={() => {
                              setEditingCardId(card.id);
                              setEditedTitle(card.title);
                            }}
                          >
                            <img
                              aria-hidden="true"
                              className="card-action-icon"
                              src={editCardIcon}
                            />
                          </button>

                          <button
                            aria-label="Delete card"
                            className="card-action-button delete-card-button"
                            type="button"
                            onClick={() => deleteCard(card.id)}
                          >
                            <img
                              aria-hidden="true"
                              className="card-action-icon"
                              src={deleteCardIcon}
                            />
                          </button>
                        </>
                      )}
                    </>
                  )}
                </div>
              ))}

            {canEdit && (
              <form
                onSubmit={createCard}
                onClick={() => setActiveListId(list.id)}
              >
                <input
                  type="text"
                  placeholder="Add a card"
                  value={activeListId === list.id ? newCardTitle : ""}
                  onChange={(e) => {
                    setActiveListId(list.id);
                    setNewCardTitle(e.target.value);
                  }}
                />

                <button type="submit">Add Card</button>
              </form>
            )}
          </section>
        ))}
        {canEdit &&
          (isCreatingList ? (
            <form
              className="list-column create-list-column"
              onSubmit={createList}
            >
              <button
                aria-label="Cancel adding list"
                className="cancel-create-list"
                type="button"
                onClick={() => {
                  setIsCreatingList(false);
                  setNewListTitle("");
                }}
              >
                ×
              </button>
              <input
                autoFocus
                type="text"
                placeholder="Enter list name"
                value={newListTitle}
                onChange={(e) => setNewListTitle(e.target.value)}
              />
              <button type="submit">Add List</button>
            </form>
          ) : (
            <button
              className="add-list-tile"
              type="button"
              onClick={() => setIsCreatingList(true)}
            >
              + Add another list
            </button>
          ))}
      </div>
    </main>
  );
}

export default BoardPage;
