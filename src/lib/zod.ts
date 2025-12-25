import { z } from "zod";

export const LocaleSchema = z.enum(["de", "ru", "uk"]);
export const ZoneSchema = z.enum(["BERLIN", "POTSDAM"]);

export const CreateCheckoutSchema = z.object({
  locale: LocaleSchema,

  packageId: z.string().min(1),
  zone: ZoneSchema,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),

  customerName: z.string().min(2),
  phone: z.string().min(6),
  email: z.string().email(),

  street: z.string().min(2),
  houseNumber: z.string().min(1),
  postalCode: z.string().min(4),
  city: z.string().min(2),

  floorElevator: z.string().optional(),
  doorCode: z.string().optional(),

  problemText: z.string().min(5),
  deviceType: z.string().min(2),
  deviceModel: z.string().optional(),

  privacyAccepted: z.literal(true),
  securityAccepted: z.literal(true),
  agbAccepted: z.literal(true),

  extra30: z.boolean().optional()
  // widerruf checkbox будет добавлен позже (условно если термин < 14 дней)
});

export type CreateCheckoutInput = z.infer<typeof CreateCheckoutSchema>;
