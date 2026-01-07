import { Router, Request, Response, NextFunction } from 'express';
import * as contactMessageController from '../controllers/contactMessageController';
import { verifyToken } from '../middleware/authMiddleware';
import upload from '../middleware/upload';

const router = Router();

// Multer error handler middleware
const handleMulterError = (err: any, _req: Request, res: Response, next: NextFunction) => {
  if (err) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({
        message: 'File too large. Maximum size is 10MB.'
      });
      return;
    }
    if (err.message === 'Only image files are allowed!') {
      res.status(400).json({
        message: 'Only image files are allowed.'
      });
      return;
    }
    res.status(400).json({
      message: err.message || 'File upload error'
    });
    return;
  }
  next();
};

// Public route - anyone can submit a message (with optional image upload)
router.post('/submit', 
  upload.single('image'),
  handleMulterError,
  contactMessageController.submitMessage
);

// Protected routes - only admins can view/manage messages
router.get('/', verifyToken, contactMessageController.getAllMessages);
router.get('/unread-count', verifyToken, contactMessageController.getUnreadCount);
router.get('/:id', verifyToken, contactMessageController.getMessageById);
router.patch('/:id/mark-read', verifyToken, contactMessageController.markAsRead);
router.post('/:id/reply', verifyToken, upload.single('image'), handleMulterError, contactMessageController.replyToMessage);
router.post('/:id/follow-up', verifyToken, upload.single('image'), handleMulterError, contactMessageController.sendFollowUpMessage);
router.delete('/:id', verifyToken, contactMessageController.deleteMessage);

// Conversation routes
router.get('/conversations/user', verifyToken, contactMessageController.getUserConversations);
router.get('/conversations/admin', verifyToken, contactMessageController.getAdminConversations);
router.get('/conversations/:id', verifyToken, contactMessageController.getConversation);
router.post('/conversations/:id/mark-read', verifyToken, contactMessageController.markConversationRead);
router.get('/conversations/unread-count', verifyToken, contactMessageController.getUnreadConversationCount);

export default router;
