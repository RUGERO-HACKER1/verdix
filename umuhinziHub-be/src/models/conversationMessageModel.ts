import pool from '../config/database';

export interface ConversationMessage {
  id?: number;
  contact_message_id: string; // UUID or string ID
  sender_id?: string;
  sender_type: 'user' | 'admin';
  sender_email: string;
  sender_name: string;
  message: string;
  image_url?: string;
  is_read?: boolean;
  created_at?: Date;
}

export const createConversationMessage = async (messageData: ConversationMessage) => {
  const { contact_message_id, sender_id, sender_type, sender_email, sender_name, message, image_url } = messageData;

  // Try with image_url first, fallback if column doesn't exist
  try {
    const query = `
      INSERT INTO conversation_messages 
      (contact_message_id, sender_id, sender_type, sender_email, sender_name, message, image_url, is_read)
      VALUES ($1, $2, $3, $4, $5, $6, $7, FALSE)
      RETURNING *
    `;

    const result = await pool.query(query, [
      contact_message_id,
      sender_id || null,
      sender_type,
      sender_email,
      sender_name,
      message,
      image_url || null
    ]);

    // Update contact_message to mark it has replies
    await pool.query(
      `UPDATE contact_messages SET has_replies = TRUE WHERE id = $1`,
      [contact_message_id]
    );

    return result.rows[0];
  } catch (error: any) {
    // If image_url column doesn't exist, try without it
    if (error.code === '42703' || error.message?.toLowerCase().includes('image_url')) {
      const fallbackQuery = `
        INSERT INTO conversation_messages 
        (contact_message_id, sender_id, sender_type, sender_email, sender_name, message, is_read)
        VALUES ($1, $2, $3, $4, $5, $6, FALSE)
        RETURNING *
      `;

      const result = await pool.query(fallbackQuery, [
        contact_message_id,
        sender_id || null,
        sender_type,
        sender_email,
        sender_name,
        message
      ]);

      // Update contact_message to mark it has replies
      await pool.query(
        `UPDATE contact_messages SET has_replies = TRUE WHERE id = $1`,
        [contact_message_id]
      );

      return result.rows[0];
    }
    throw error;
  }
};

export const getConversationByContactMessageId = async (contactMessageId: string) => {
  const query = `
    SELECT * FROM conversation_messages
    WHERE contact_message_id = $1
    ORDER BY created_at ASC
  `;

  const result = await pool.query(query, [contactMessageId]);
  return result.rows;
};

export const getConversationsByUserEmail = async (userEmail: string) => {
  const query = `
    SELECT 
      cm.id as contact_message_id,
      cm.name,
      cm.email,
      cm.message as initial_message,
      cm.created_at as contact_created_at,
      cm.status,
      cm.has_replies,
      cm.image_url,
      conv.id as conversation_id,
      conv.sender_type,
      conv.sender_name,
      conv.message as conversation_message,
      conv.image_url,
      conv.is_read,
      conv.created_at as conversation_created_at
    FROM contact_messages cm
    LEFT JOIN conversation_messages conv ON cm.id = conv.contact_message_id
    WHERE cm.email = $1
    ORDER BY cm.created_at DESC, conv.created_at ASC
  `;

  const result = await pool.query(query, [userEmail]);
  return result.rows;
};

export const getConversationsForAdmin = async () => {
  const query = `
    SELECT 
      cm.id as contact_message_id,
      cm.name,
      cm.email,
      cm.message as initial_message,
      cm.created_at as contact_created_at,
      cm.status,
      cm.has_replies,
      cm.image_url,
      conv.id as conversation_id,
      conv.sender_type,
      conv.sender_name,
      conv.message as conversation_message,
      conv.image_url,
      conv.is_read,
      conv.created_at as conversation_created_at
    FROM contact_messages cm
    LEFT JOIN conversation_messages conv ON cm.id = conv.contact_message_id
    ORDER BY cm.created_at DESC, conv.created_at ASC
  `;

  const result = await pool.query(query);
  return result.rows;
};

export const markConversationAsRead = async (contactMessageId: string, userEmail: string) => {
  const query = `
    UPDATE conversation_messages
    SET is_read = TRUE
    WHERE contact_message_id = $1 
    AND sender_email != $2
    AND is_read = FALSE
  `;

  await pool.query(query, [contactMessageId, userEmail]);
};

export const getUnreadConversationCount = async (userEmail: string) => {
  // First check if table exists by trying a simple query
  try {
    const checkQuery = `
      SELECT COUNT(*) as count
      FROM conversation_messages conv
      INNER JOIN contact_messages cm ON conv.contact_message_id::text = cm.id::text
      WHERE cm.email = $1
      AND conv.sender_type = 'admin'
      AND conv.is_read = FALSE
    `;

    const result = await pool.query(checkQuery, [userEmail]);
    return parseInt(result.rows[0]?.count || '0') || 0;
  } catch (error: any) {
    // If table doesn't exist or any other error, return 0
    if (error.message?.includes('does not exist') || error.code === '42P01') {
      console.log('conversation_messages table does not exist. Returning 0.');
      return 0;
    }
    // Re-throw other errors
    throw error;
  }
};

