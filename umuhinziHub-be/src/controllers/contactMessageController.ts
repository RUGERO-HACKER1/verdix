import { Request, Response } from 'express';
import * as ContactMessageModel from '../models/contactMessageModel';
import * as ConversationMessageModel from '../models/conversationMessageModel';
import { sendAdminNotification, sendAdminNotificationWithImage } from '../services/emailService';
import { createAdminNotification } from '../models/adminNotificationModel';

export const submitMessage = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, message } = req.body;
    let imageUrl: string | undefined;

    console.log('Received contact message:', { name, email, message: message?.substring(0, 50), hasFile: !!req.file });

    if (!name || !email || !message) {
      res.status(400).json({
        message: 'Name, email, and message are required'
      });
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({
        message: 'Please provide a valid email address'
      });
      return;
    }

    // Check email domain has proper format
    const domain = email.split('@')[1];
    if (!domain || domain.split('.').length < 2) {
      res.status(400).json({
        message: 'Please provide a valid email domain'
      });
      return;
    }

    // Handle image upload if present
    if (req.file) {
      // Convert image buffer to base64 data URL for storage
      const base64Image = req.file.buffer.toString('base64');
      const mimeType = req.file.mimetype;
      imageUrl = `data:${mimeType};base64,${base64Image}`;
      console.log('Image uploaded:', {
        size: req.file.size,
        mimetype: mimeType,
        hasImageUrl: !!imageUrl
      });
    }

    const newMessage = await ContactMessageModel.createMessage({
      name,
      email,
      message,
      image_url: imageUrl
    });

    console.log('Message created:', {
      id: newMessage.id,
      hasImage: !!newMessage.image_url,
      imageUrlLength: newMessage.image_url?.length || 0
    });

    // Send email notification to all admins
    try {
      // Build email HTML with optional image
      let emailHtml = `
        <h3>New Message from ${name}</h3>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Message:</strong></p>
        <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 10px 0;">
          <p>${message}</p>
        </div>
      `;

      if (imageUrl && req.file) {
        // Include image in email as attachment and inline reference
        emailHtml += `
          <p><strong>Image Attachment:</strong></p>
          <div style="margin: 10px 0;">
            <p style="color: #666; font-size: 14px;">An image has been attached to this message. View it in the admin dashboard.</p>
            <p style="color: #888; font-size: 12px;">Note: Some email clients may not display inline images. Please check the admin dashboard to view the full image.</p>
          </div>
        `;

        // Send email with image attachment
        try {
          await sendAdminNotificationWithImage('New Contact Message', emailHtml, req.file);
        } catch (emailError) {
          console.error('Error sending email with image attachment:', emailError);
          // Fallback to regular email without attachment
          await sendAdminNotification('New Contact Message', emailHtml);
        }
      } else {
        emailHtml += `<p>You can reply to this message by clicking the button below.</p>`;
        await sendAdminNotification('New Contact Message', emailHtml);
      }

      // Create admin notification in database
      const notificationMessage = imageUrl
        ? `${name} (${email}) sent: "${message.substring(0, 100)}${message.length > 100 ? '...' : ''}" [with image]`
        : `${name} (${email}) sent: "${message.substring(0, 100)}${message.length > 100 ? '...' : ''}"`;

      await createAdminNotification({
        user_id: null,
        type: 'contact_message',
        title: `New message from ${name}${imageUrl ? ' (with image)' : ''}`,
        message: notificationMessage,
        status: 'unread'
      });

      console.log('Email notification sent to all admins for new contact message');
    } catch (emailError) {
      console.error('Failed to send admin notification email:', emailError);
      // Don't fail the request if email fails
    }

    res.status(201).json({
      message: 'Message sent successfully',
      data: newMessage
    });
  } catch (error) {
    console.error('❌ Error submitting message:', error);
    console.error('Error details:', error instanceof Error ? {
      message: error.message,
      stack: error.stack,
      name: error.name
    } : error);

    // Provide more specific error messages
    let errorMessage = 'Failed to submit message';
    if (error instanceof Error) {
      if (error.message.includes('image_url') || error.message.includes('column')) {
        errorMessage = 'Database error: image_url column may not exist. Please run the migration.';
      } else if (error.message.includes('email')) {
        errorMessage = 'Email service error. Message saved but notification failed.';
      } else {
        errorMessage = error.message;
      }
    }

    res.status(500).json({
      message: errorMessage,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const getAllMessages = async (_req: Request, res: Response): Promise<void> => {
  try {
    const messages = await ContactMessageModel.getAllMessages();
    res.status(200).json({
      success: true,
      data: messages
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({
      message: 'Failed to fetch messages',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const getMessageById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const message = await ContactMessageModel.getMessageById(id);

    if (!message) {
      res.status(404).json({ message: 'Message not found' });
      return;
    }

    res.status(200).json({
      success: true,
      data: message
    });
  } catch (error) {
    console.error('Error fetching message:', error);
    res.status(500).json({
      message: 'Failed to fetch message',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const markAsRead = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updatedMessage = await ContactMessageModel.updateMessageStatus(
      id,
      'read'
    );

    if (!updatedMessage) {
      res.status(404).json({ message: 'Message not found' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Message marked as read',
      data: updatedMessage
    });
  } catch (error) {
    console.error('Error updating message:', error);
    res.status(500).json({
      message: 'Failed to update message',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const deleteMessage = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const deletedMessage = await ContactMessageModel.deleteMessage(id);

    if (!deletedMessage) {
      res.status(404).json({ message: 'Message not found' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Message deleted successfully',
      data: deletedMessage
    });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({
      message: 'Failed to delete message',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const getUnreadCount = async (_req: Request, res: Response): Promise<void> => {
  try {
    const count = await ContactMessageModel.getUnreadCount();
    res.status(200).json({
      success: true,
      count
    });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({
      message: 'Failed to fetch unread count',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const replyToMessage = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { replyMessage } = req.body;
    const adminEmail = (req.user as any)?.email || 'Admin';
    const adminName = (req.user as any)?.name || 'Admin';
    const adminId = (req.user as any)?.id;
    let imageUrl: string | undefined;

    if (!replyMessage) {
      res.status(400).json({ message: 'Reply message is required' });
      return;
    }

    // Handle image upload if present
    if (req.file) {
      const base64Image = req.file.buffer.toString('base64');
      const mimeType = req.file.mimetype;
      imageUrl = `data:${mimeType};base64,${base64Image}`;
    }

    // Get the original message
    const originalMessage = await ContactMessageModel.getMessageById(id);

    if (!originalMessage) {
      res.status(404).json({ message: 'Message not found' });
      return;
    }

    // Send reply email to the user
    const nodemailer = require('nodemailer');
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: originalMessage.email,
      subject: `Re: Your message to UmuhinziHub`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #0FA958;">Reply from UmuhinziHub Admin</h2>
          <p>Hello ${originalMessage.name},</p>
          <p>Thank you for contacting us. Here's our response:</p>
          <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p>${replyMessage}</p>
          </div>
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;">
          <p style="color: #666;"><strong>Your original message:</strong></p>
          <p style="color: #888;">"${originalMessage.message}"</p>
          <hr style="margin-top: 30px; border: none; border-top: 1px solid #ddd;">
          <p style="color: #888; font-size: 12px;">
            Best regards,<br>
            UmuhinziHub Team
          </p>
        </div>
      `
    });

    // Create notification for the admin who replied
    await createAdminNotification({
      user_id: adminId || 'admin',
      type: 'message_reply',
      title: 'Message Reply Sent',
      message: `You replied to ${originalMessage.name}'s message: "${replyMessage.substring(0, 100)}${replyMessage.length > 100 ? '...' : ''}"`,
      status: 'unread'
    });

    // Send confirmation email to the admin
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: adminEmail,
      subject: 'Reply Sent - UmuhinziHub',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #0FA958;">Reply Confirmation</h2>
          <p>Hello ${adminName},</p>
          <p>Your reply has been successfully sent to <strong>${originalMessage.name}</strong> (${originalMessage.email}).</p>
          <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p><strong>Your Reply:</strong></p>
            <p>${replyMessage}</p>
          </div>
          <p style="color: #666;"><strong>Original Message:</strong></p>
          <p style="color: #888;">"${originalMessage.message}"</p>
        </div>
      `
    });

    // Store the reply in conversation_messages table
    // Note: id can be UUID or integer, so we pass it as-is
    try {
      await ConversationMessageModel.createConversationMessage({
        contact_message_id: id, // Keep as string (works for both UUID and integer)
        sender_id: adminId,
        sender_type: 'admin',
        sender_email: adminEmail,
        sender_name: adminName,
        message: replyMessage,
        image_url: imageUrl
      });
    } catch (convError: any) {
      // Log the error but don't fail the entire reply if conversation storage fails
      console.error('Error storing conversation message (reply still sent via email):', convError);
      // Continue - email was already sent successfully
    }

    // Mark message as read
    await ContactMessageModel.updateMessageStatus(id, 'read');

    res.status(200).json({
      success: true,
      message: 'Reply sent successfully'
    });
  } catch (error) {
    console.error('Error replying to message:', error);
    res.status(500).json({
      message: 'Failed to send reply',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Send follow-up message (for users)
export const sendFollowUpMessage = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { message } = req.body;
    const userEmail = (req.user as any)?.email;
    const userName = (req.user as any)?.name || 'User';
    const userId = (req.user as any)?.id;
    let imageUrl: string | undefined;

    if (!message || !message.trim()) {
      res.status(400).json({ message: 'Message is required' });
      return;
    }

    // Handle image upload if present
    if (req.file) {
      const base64Image = req.file.buffer.toString('base64');
      const mimeType = req.file.mimetype;
      imageUrl = `data:${mimeType};base64,${base64Image}`;
    }

    // Get the original message to verify it belongs to this user
    const originalMessage = await ContactMessageModel.getMessageById(id);

    if (!originalMessage) {
      res.status(404).json({ message: 'Message not found' });
      return;
    }

    // Verify the message belongs to the current user
    if (originalMessage.email !== userEmail) {
      res.status(403).json({ message: 'You can only reply to your own messages' });
      return;
    }

    // Store the follow-up message in conversation_messages table
    try {
      await ConversationMessageModel.createConversationMessage({
        contact_message_id: id,
        sender_id: userId,
        sender_type: 'user',
        sender_email: userEmail,
        sender_name: userName,
        message: message.trim(),
        image_url: imageUrl
      });

      // --- NEW: Notify Admin ---
      try {
        // 1. Create Admin Notification in DB
        await createAdminNotification({
          user_id: null, // null means all admins
          type: 'contact_message', // Reuse this type or create 'message_reply'
          title: `New reply from ${userName}`,
          message: `${userName} replied: "${message.substring(0, 50)}${message.length > 50 ? '...' : ''}"`,
          status: 'unread'
        });

        // 2. Send Email to Admin
        // We need to fetch admin email(s) or send to a general support email
        // For now, we'll use the configured EMAIL_USER as the recipient (self-email) or a specific admin email if env var exists
        const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER;

        if (adminEmail) {
          const emailHtml = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #0FA958;">New Reply Received</h2>
              <p><strong>${userName}</strong> (${userEmail}) has replied to a conversation.</p>
              <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <p>${message}</p>
              </div>
              ${imageUrl ? '<p><em>[Image attached]</em></p>' : ''}
              <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;">
              <p style="color: #666;"><strong>Original Thread ID:</strong> ${id}</p>
              <p><a href="${process.env.FRONTEND_URL || 'http://localhost:5172'}/admin/messages" style="background-color: #0FA958; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View in Dashboard</a></p>
            </div>
          `;

          await sendAdminNotification(`New Reply from ${userName} - UmuhinziHub`, emailHtml);
          console.log('Admin notification email sent for user reply');
        }
      } catch (notifError) {
        console.error('Failed to notify admin of user reply:', notifError);
        // Don't fail the request, just log it
      }
      // --- END NEW ---

      res.status(200).json({
        success: true,
        message: 'Follow-up message sent successfully'
      });
    } catch (convError: any) {
      // If table doesn't exist, return error
      if (convError.message?.includes('does not exist') || convError.code === '42P01') {
        res.status(500).json({
          success: false,
          message: 'Conversation system not set up. Please contact support.'
        });
      } else {
        throw convError;
      }
    }
  } catch (error) {
    console.error('Error sending follow-up message:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send follow-up message',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get conversation history for a specific contact message
export const getConversation = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    // Check if conversation_messages table exists by trying to query it
    let conversation: any[] = [];
    try {
      conversation = await ConversationMessageModel.getConversationByContactMessageId(id);
    } catch (tableError: any) {
      // If table doesn't exist, return empty array instead of error
      if (tableError.message?.includes('does not exist') || tableError.code === '42P01') {
        console.log('conversation_messages table does not exist yet. Run the migration.');
        conversation = [];
      } else {
        throw tableError;
      }
    }

    res.status(200).json({
      success: true,
      data: conversation
    });
  } catch (error) {
    console.error('Error fetching conversation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch conversation',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get all conversations for the logged-in user (by email)
export const getUserConversations = async (req: Request, res: Response): Promise<void> => {
  try {
    const userEmail = (req.user as any)?.email;

    if (!userEmail) {
      res.status(401).json({
        success: false,
        message: 'User email not found'
      });
      return;
    }

    // First, get all contact messages from this user (optimized query)
    let contactMessages: any[] = [];
    try {
      // Get contact messages directly by email (much faster than fetching all)
      contactMessages = await ContactMessageModel.getMessagesByEmail(userEmail);
    } catch (error: any) {
      console.error('Error fetching contact messages:', error);
      // Continue with empty array
    }

    // Try to get conversation messages if table exists
    let conversations: any[] = [];
    try {
      conversations = await ConversationMessageModel.getConversationsByUserEmail(userEmail);
    } catch (tableError: any) {
      // If table doesn't exist, we'll use contact messages only
      if (tableError.message?.includes('does not exist') || tableError.code === '42P01') {
        console.log('conversation_messages table does not exist yet. Using contact_messages only.');
        conversations = [];
      } else {
        throw tableError;
      }
    }

    // Group conversations by contact_message_id
    const groupedConversations: any = {};

    // If we have conversation data, use it
    if (conversations.length > 0) {
      conversations.forEach((row: any) => {
        const contactId = row.contact_message_id;
        if (!groupedConversations[contactId]) {
          groupedConversations[contactId] = {
            contact_message_id: contactId,
            name: row.name,
            email: row.email,
            initial_message: row.initial_message,
            contact_created_at: row.contact_created_at,
            status: row.status,
            has_replies: row.has_replies || false,
            image_url: row.image_url,
            messages: []
          };
        }

        if (row.conversation_id) {
          groupedConversations[contactId].messages.push({
            id: row.conversation_id,
            sender_type: row.sender_type,
            sender_name: row.sender_name,
            message: row.conversation_message,
            image_url: row.image_url,
            is_read: row.is_read,
            created_at: row.conversation_created_at
          });
        }
      });
    } else if (contactMessages.length > 0) {
      // If no conversation data but we have contact messages, create entries from contact messages
      contactMessages.forEach((msg: any) => {
        groupedConversations[msg.id] = {
          contact_message_id: msg.id,
          name: msg.name,
          email: msg.email,
          initial_message: msg.message,
          contact_created_at: msg.created_at,
          status: msg.status || 'unread',
          has_replies: false,
          image_url: msg.image_url,
          messages: []
        };
      });
    }

    res.status(200).json({
      success: true,
      data: Object.values(groupedConversations)
    });
  } catch (error) {
    console.error('Error fetching user conversations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch conversations',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get all conversations for admin
export const getAdminConversations = async (_req: Request, res: Response): Promise<void> => {
  try {
    let conversations: any[] = [];
    try {
      conversations = await ConversationMessageModel.getConversationsForAdmin();
    } catch (tableError: any) {
      // If table doesn't exist, return empty array instead of error
      if (tableError.message?.includes('does not exist') || tableError.code === '42P01') {
        console.log('conversation_messages table does not exist yet. Run the migration.');
        conversations = [];
      } else {
        throw tableError;
      }
    }

    // Group conversations by contact_message_id
    const groupedConversations: any = {};
    conversations.forEach((row: any) => {
      const contactId = row.contact_message_id;
      if (!groupedConversations[contactId]) {
        groupedConversations[contactId] = {
          contact_message_id: contactId,
          name: row.name,
          email: row.email,
          initial_message: row.initial_message,
          contact_created_at: row.contact_created_at,
          status: row.status,
          has_replies: row.has_replies || false,
          image_url: row.image_url,
          messages: []
        };
      }

      if (row.conversation_id) {
        groupedConversations[contactId].messages.push({
          id: row.conversation_id,
          sender_type: row.sender_type,
          sender_name: row.sender_name,
          message: row.conversation_message,
          image_url: row.image_url,
          is_read: row.is_read,
          created_at: row.conversation_created_at
        });
      }
    });

    res.status(200).json({
      success: true,
      data: Object.values(groupedConversations)
    });
  } catch (error) {
    console.error('Error fetching admin conversations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch conversations',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Mark conversation messages as read
export const markConversationRead = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userEmail = (req.user as any)?.email;

    if (!userEmail) {
      res.status(401).json({
        success: false,
        message: 'User email not found'
      });
      return;
    }

    try {
      await ConversationMessageModel.markConversationAsRead(id, userEmail);
    } catch (tableError: any) {
      // If table doesn't exist, just return success (nothing to mark)
      if (tableError.message?.includes('does not exist') || tableError.code === '42P01') {
        console.log('conversation_messages table does not exist yet. Run the migration.');
        res.status(200).json({
          success: true,
          message: 'Conversation marked as read'
        });
        return;
      } else {
        throw tableError;
      }
    }

    res.status(200).json({
      success: true,
      message: 'Conversation marked as read'
    });
  } catch (error) {
    console.error('Error marking conversation as read:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark conversation as read',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get unread conversation count for user
export const getUnreadConversationCount = async (req: Request, res: Response): Promise<void> => {
  try {
    const userEmail = (req.user as any)?.email;

    if (!userEmail) {
      res.status(401).json({
        success: false,
        message: 'User email not found'
      });
      return;
    }

    let count = 0;
    try {
      count = await ConversationMessageModel.getUnreadConversationCount(userEmail);
    } catch (tableError: any) {
      // If table doesn't exist or any error, return 0 instead of error
      console.error('Error in getUnreadConversationCount:', tableError);
      if (tableError.message?.includes('does not exist') || tableError.code === '42P01') {
        console.log('conversation_messages table does not exist yet. Run the migration.');
        count = 0;
      } else {
        // For any other error, log it but return 0 to prevent breaking the UI
        console.error('Unexpected error fetching unread count, returning 0:', tableError.message);
        count = 0;
      }
    }

    res.status(200).json({
      success: true,
      count
    });
  } catch (error) {
    console.error('Error fetching unread conversation count:', error);
    // Return 0 instead of error to prevent UI breaking
    res.status(200).json({
      success: true,
      count: 0
    });
  }
};
