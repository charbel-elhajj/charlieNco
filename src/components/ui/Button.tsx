import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary";
export type ButtonSize = "md" | "lg";

interface ButtonOwnerProps {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly className?: string;
  readonly children: React.ReactNode;
}

type ButtonLikeProps = ButtonOwnerProps &
  (
    | ({ readonly href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
    | ({ readonly href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>)
  );

const BASE_CLASS =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: "bg-brand text-cream hover:bg-brand-deep",
  secondary: "border border-solid border-brand/25 bg-card text-brand hover:border-brand hover:bg-brand-soft",
};

const SIZE_CLASS: Record<ButtonSize, string> = {
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
};

export function Button(props: ButtonLikeProps) {
  const { variant = "primary", size = "md", className = "", children, ...rest } = props;
  const classes = `${BASE_CLASS} ${VARIANT_CLASS[variant]} ${SIZE_CLASS[size]} ${className}`;

  if (props.href !== undefined) {
    const anchorProps = { ...rest, href: props.href } as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a className={classes} {...anchorProps}>
        {children}
      </a>
    );
  }

  return (
    <button className={classes} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {children}
    </button>
  );
}
