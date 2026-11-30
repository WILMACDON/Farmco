import vine from '@vinejs/vine'

const email = vine.string().toLowerCase().trim().email()

export const createUserValidator = vine.compile(
  vine.object({
    fullName: vine.string().maxLength(255),
    organizationName: vine.string().trim().minLength(2).maxLength(255),
    email,
    password: vine.string(),
    confirmPassword: vine.string().confirmed({ confirmationField: 'confirmPassword' }),
    planId: vine.string().optional(),
    frequency: vine.enum(['monthly', 'yearly']).optional(),
  }),
)

export const loginValidator = vine.compile(
  vine.object({
    email,
    password: vine.string(),
    remember: vine.boolean().optional(),
    referrer: vine.string().optional(),
  }),
)

export const forgotPasswordValidator = vine.compile(
  vine.object({
    email,
  }),
)

export const resendVerificationValidator = vine.compile(
  vine.object({
    email: vine.string().toLowerCase().trim().email().optional(),
  }),
)

export const resetPasswordValidator = vine.compile(
  vine.object({
    newPassword: vine.string(),
    token: vine.string(),
  }),
)
