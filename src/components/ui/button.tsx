import type { ButtonHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router'
import { cn } from '@/lib/utils'
import { buttonVariants, type ButtonVariants } from '@/lib/variants'

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & ButtonVariants

export function Button({ className, variant, size, block, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonVariants({ variant, size, block }), className)} {...props} />
}

export function ButtonLink({ className, variant, size, block, ...props }: LinkProps & ButtonVariants) {
  return <Link className={cn(buttonVariants({ variant, size, block }), className)} {...props} />
}
