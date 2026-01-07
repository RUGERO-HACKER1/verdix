import pool from '../config/database';

export interface ContactMessage {
  id?: string;
  name: string;
  email: string;
  message: string;
  image_url?: string;
  status?: 'unread' | 'read';
  created_at?: Date;
}

export const createMessage = async (messageData: ContactMessage) => {
  const { name, email, message, image_url } = messageData;
  
  console.log('Creating message with image_url:', { 
    hasImageUrl: !!image_url, 
    imageUrlLength: image_url?.length || 0 
  });
  
  // Try to insert with image_url first (if column exists)
  // If it fails, fall back to insert without image_url
  try {
    const query = `
      INSERT INTO contact_messages (name, email, message, image_url, status)
      VALUES ($1, $2, $3, $4, 'unread')
      RETURNING *
    `;
    
    const result = await pool.query(query, [name, email, message, image_url || null]);
    const createdMessage = result.rows[0];
    console.log('Message created successfully:', { 
      id: createdMessage.id, 
      hasImageUrl: !!createdMessage.image_url,
      imageUrlLength: createdMessage.image_url?.length || 0 
    });
    return createdMessage;
  } catch (error: any) {
    // If error is about column not existing, try without image_url
    // PostgreSQL error codes: 42703 = undefined column
    const errorMessage = error.message?.toLowerCase() || '';
    const errorCode = error.code;
    
    if (errorCode === '42703' || errorMessage.includes('image_url') || (errorMessage.includes('column') && errorMessage.includes('does not exist'))) {
      console.log('⚠️ image_url column not found, inserting without image. Please run the migration!');
      const fallbackQuery = `
        INSERT INTO contact_messages (name, email, message, status)
        VALUES ($1, $2, $3, 'unread')
        RETURNING *
      `;
      
      const result = await pool.query(fallbackQuery, [name, email, message]);
      return result.rows[0];
    }
    // Re-throw if it's a different error
    console.error('Database error creating message:', error);
    throw error;
  }
};

export const getAllMessages = async () => {
  const query = `
    SELECT * FROM contact_messages
    ORDER BY created_at DESC
  `;
  
  const result = await pool.query(query);
  const messagesWithImages = result.rows.filter(m => m.image_url);
  console.log(`Retrieved ${result.rows.length} messages, ${messagesWithImages.length} with images`);
  if (messagesWithImages.length > 0) {
    console.log('Sample message with image:', {
      id: messagesWithImages[0].id,
      hasImageUrl: !!messagesWithImages[0].image_url,
      imageUrlLength: messagesWithImages[0].image_url?.length || 0
    });
  }
  return result.rows;
};

export const getMessageById = async (id: string) => {
  const query = `
    SELECT * FROM contact_messages
    WHERE id = $1
  `;
  
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

export const updateMessageStatus = async (id: string, status: 'read' | 'unread') => {
  const query = `
    UPDATE contact_messages
    SET status = $1
    WHERE id = $2
    RETURNING *
  `;
  
  const result = await pool.query(query, [status, id]);
  return result.rows[0];
};

export const deleteMessage = async (id: string) => {
  const query = `
    DELETE FROM contact_messages
    WHERE id = $1
    RETURNING *
  `;
  
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

export const getUnreadCount = async () => {
  const query = `
    SELECT COUNT(*) as count
    FROM contact_messages
    WHERE status = 'unread'
  `;
  
  const result = await pool.query(query);
  return parseInt(result.rows[0].count);
};

export const getMessagesByEmail = async (email: string) => {
  const query = `
    SELECT * FROM contact_messages
    WHERE email = $1
    ORDER BY created_at DESC
  `;
  
  const result = await pool.query(query, [email]);
  return result.rows;
};
