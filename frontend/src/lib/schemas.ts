import { z } from 'zod'

export const loginSchema = z.object({
  correo: z.string().trim().email('Ingresa un correo electrónico válido (ej. nombre@dominio.com).'),
  password: z.string().min(1, 'La contraseña es obligatoria.'),
})

export const registerSchema = z.object({
  nombreCompleto: z.string().trim().min(3, 'El nombre completo debe tener al menos 3 caracteres.').max(150),
  correo: z.string().trim().email('Ingresa un correo electrónico válido.'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres alfanuméricos.'),
  confirmarPassword: z.string().min(8, 'Confirma tu contraseña.'),
  telefono: z.string().trim().max(30).optional(),
  direccionLinea: z.string().trim().max(255).optional(),
  ciudad: z.string().trim().max(80).optional(),
  codigoPostal: z.string().trim().max(20).optional(),
  aceptaTerminos: z.boolean().refine((v) => v === true, {
    message: 'Debes aceptar los Términos y Condiciones y la Política de Privacidad.',
  }),
}).refine((data) => data.password === data.confirmarPassword, {
  message: 'Las contraseñas no coinciden.',
  path: ['confirmarPassword'],
})

export const categoriaSchema = z.object({
  nombre: z.string().trim().min(2, 'El nombre de la categoría debe tener al menos 2 caracteres.').max(80),
  slug: z.string().trim().max(100).optional(),
  activa: z.boolean().default(true),
})

export const ticketSoporteSchema = z.object({
  nombreContacto: z.string().trim().min(3, 'Ingresa tu nombre completo (mínimo 3 caracteres).').max(150),
  correoContacto: z.string().trim().email('Ingresa un correo electrónico válido.'),
  categoriaSoporte: z.string().trim().min(3, 'Selecciona una categoría de consulta.').max(50),
  codigoOrdenRef: z.string().trim().max(40).optional(),
  asunto: z.string().trim().min(4, 'Escribe un asunto claro (mínimo 4 caracteres).').max(180),
  mensaje: z.string().trim().min(10, 'Describe tu solicitud con al menos 10 caracteres.').max(2000),
})

export const productoSchema = z.object({
  idCategoria: z.coerce.number().int().positive('Selecciona una categoría válida.'),
  sku: z.string().trim().min(3, 'El SKU debe tener al menos 3 caracteres.').max(40),
  nombre: z.string().trim().min(3, 'El nombre debe tener al menos 3 caracteres.').max(150),
  descripcion: z.string().trim().optional(),
  precio: z.coerce.number().gt(0, 'El precio unitario debe ser estrictamente mayor a 0.00.'),
  stock: z.coerce.number().int().min(0, 'El stock no puede ser un número negativo.'),
  imagenUrl: z.string().trim().max(500).optional(),
  activo: z.boolean().default(true),
})

export const checkoutManualDirSchema = z.object({
  direccionEntregaManual: z.string().trim().min(8, 'Ingresa una dirección de entrega completa (mínimo 8 caracteres).').max(255),
})

export type LoginFormValues = z.infer<typeof loginSchema>
export type RegisterFormValues = z.infer<typeof registerSchema>
export type ProductoFormValues = z.infer<typeof productoSchema>
