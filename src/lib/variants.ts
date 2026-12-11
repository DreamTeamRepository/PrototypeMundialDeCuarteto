import { cva, type VariantProps } from 'class-variance-authority'

/** Botones del esquema: píldoras con el borde inferior "hundido". */
export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-full font-extrabold uppercase tracking-[-0.01em] transition-[transform,box-shadow,background-color,color,opacity] duration-150 ease-out active:translate-y-[3px] disabled:pointer-events-none disabled:opacity-45 select-none',
  {
    variants: {
      variant: {
        amarillo: 'bg-amarillo text-tinta shadow-[0_5px_0_0_var(--color-amarillo-hondo)] hover:brightness-105 active:shadow-[0_2px_0_0_var(--color-amarillo-hondo)]',
        tinta: 'bg-tinta text-amarillo shadow-[0_5px_0_0_rgb(0_0_0/0.45)] hover:bg-noche active:shadow-[0_2px_0_0_rgb(0_0_0/0.45)]',
        rosa: 'bg-rosa-fuerte text-white shadow-[0_5px_0_0_#9c0f4a] hover:brightness-105 active:shadow-[0_2px_0_0_#9c0f4a]',
        outline: 'border-2 border-tinta text-tinta hover:bg-tinta hover:text-crema normal-case font-bold',
        'outline-claro': 'border-2 border-crema/70 text-crema hover:bg-crema hover:text-tinta normal-case font-bold',
        ghost: 'text-fg hover:bg-crema-2 normal-case font-semibold',
      },
      size: {
        sm: 'h-10 px-4 text-sm',
        md: 'h-12 px-6 text-[15px]',
        lg: 'h-14 px-8 text-base sm:h-16 sm:px-9 sm:text-lg',
      },
      block: { true: 'w-full' },
    },
    defaultVariants: { variant: 'amarillo', size: 'md' },
  },
)

export type ButtonVariants = VariantProps<typeof buttonVariants>
