const pool = require("./pool");

// getUserById, getByUsername,  postSignUp, updateUser, deleteUser, giveMemberShip  USER
// getAllMessages, postMessage, deleteMessage, likeMessage, unlikeMessage        MESSAGE


// USER
async function getUserById(id) {
    const { rows } = await pool.query( 
      `SELECT * FROM users WHERE id = $1`,[id]
    );

    return rows[0];
}

async function getByUsername(username) {
    const { rows } = await pool.query( 
      `SELECT * FROM users WHERE username = $1`,[username]
    );

    return rows[0];
}

async function postSignUp(user) {
  await pool.query("INSERT INTO users (username, name, email, password, membership) VALUES ($1, $2, $3, $4, $5)", 
    [ user.username, 
      user.name, 
      user.email, 
      user.password, 
      user.membership, 
    ]);
}

async function updateUser(id, user) {

  const { rowCount } = await pool.query(
    `UPDATE users
     SET username = $1,
         name = $2,
         email = $3,
         password = $4,
         membership = $5
     WHERE id = $6`,
    [
      user.name,
      user.description,
      user.code,
      user.price,
      user.coin,
      id,
    ]
  );

  if (rowCount === 0) {
    throw new Error("User not Found.");
  }
}

async function deleteUser(id) {
  const { rowCount } = await pool.query(
    "DELETE FROM users WHERE id = $1",
    [id]
  );

  if (rowCount === 0) {
    throw new Error("User not Found.");
  }
}


async function giveMemberShip(id, user) {
  const { rowCount } = await pool.query(
    `UPDATE users
     SET membership = 'member'
     WHERE id = $1`,
    [id,]
  );

  if (rowCount === 0) {
    throw new Error("User not Found.");
  }
}


// MESSAGE

async function getAllMessages(order, userId) {
  const orders = {
    newest: "m.date_posted DESC",
    oldest: "m.date_posted ASC",
    most_liked: "likes DESC, m.date_posted DESC",
    least_liked: "likes ASC, m.date_posted DESC",
  };
  const orderBy = orders[order] ?? orders.newest;

  const { rows } = await pool.query(
    `SELECT m.id, m.title, m.content, m.date_posted,
            u.name AS author_name, u.username AS author_username,
            COUNT(l.user_id)::int AS likes,
            COALESCE(BOOL_OR(l.user_id = $1), false) AS liked_by_me
     FROM message m
     JOIN users u ON u.id = m.user_id
     LEFT JOIN message_likes l ON l.message_id = m.id
     GROUP BY m.id, u.id
     ORDER BY ${orderBy}`,
    [userId ?? null]
  );
  return rows;
}

async function postMessage(idUser, message) {
  await pool.query("INSERT INTO message (title, date_posted, content, user_id) VALUES ($1, $2, $3, $4)", 
    [ message.title, 
      message.date_posted,
      message.content,
      idUser, 
    ]);
}

async function deleteMessage(messageId) {
  const { rowCount } = await pool.query(
    "DELETE FROM message WHERE id = $1",
    [messageId]
  );

  if (rowCount === 0) {
    throw new Error("Product not Found.");
  }
}

async function likeMessage(userId, messageId) {
  await pool.query(
    `INSERT INTO message_likes (user_id, message_id)
     VALUES ($1, $2)
     ON CONFLICT DO NOTHING`,
    [userId, messageId]
  );
}

async function unlikeMessage(userId, messageId) {
  await pool.query(
    "DELETE FROM message_likes WHERE user_id = $1 AND message_id = $2",
    [userId, messageId]
  );
}

async function hasUserLiked(userId, messageId) {
  const { rowCount } = await pool.query(
    "SELECT 1 FROM message_likes WHERE user_id = $1 AND message_id = $2",
    [userId, messageId]
  );
  return rowCount > 0;
}

module.exports = {
    getUserById,
    getByUsername,
    postSignUp,
    updateUser,
    deleteUser,
    giveMemberShip,


    getAllMessages,
    postMessage,
    deleteMessage,
    likeMessage,
    unlikeMessage,
    hasUserLiked
};