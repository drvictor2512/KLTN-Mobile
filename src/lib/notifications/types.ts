import { z } from 'zod';

const deliverySchema = z.enum(['PENDING', 'SENT', 'FAILED', 'CANCELLED']);
export const notificationSchema = z.object({
  id: z.string().uuid(), type: z.enum(['SIGNING_REMINDER', 'SIGNING_COMPLETED', 'DOCUMENT_EXPIRED', 'GUEST_DOCUMENT_READY']),
  title: z.string(), body: z.string(), actionPath: z.string().nullable(), status: deliverySchema,
  readAt: z.string().datetime().nullable(), createdAt: z.string().datetime(), sentAt: z.string().datetime().nullable(),
});
export const notificationListSchema = z.object({
  items: z.array(notificationSchema), total: z.number().int().nonnegative(), page: z.number().int().positive(),
  limit: z.number().int().positive(), totalPages: z.number().int().nonnegative(), unreadCount: z.number().int().nonnegative(),
});
export const reminderOverviewSchema = z.object({
  intervalHours: z.number(), emailEnabled: z.boolean(), items: z.array(z.object({
    signerId: z.string().uuid(), fullName: z.string(), email: z.string(), blockedReason: z.string().nullable(),
    nextAllowedAt: z.string().datetime().nullable(), latest: z.object({
      status: deliverySchema, createdAt: z.string().datetime(), sentAt: z.string().datetime().nullable(), attemptCount: z.number(),
    }).nullable(),
  })),
});
export type AppNotification = z.infer<typeof notificationSchema>;
export type NotificationList = z.infer<typeof notificationListSchema>;
export type ReminderOverview = z.infer<typeof reminderOverviewSchema>;
export type ReminderItem = ReminderOverview['items'][number];
