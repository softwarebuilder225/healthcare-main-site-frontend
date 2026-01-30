import React from "react";
import { twMerge } from "tailwind-merge";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

const Card: React.FC<CardProps> = ({ className = "", ...props }) => {
  const baseStyles = "border rounded-[16px] bg-white";
  const cardClasses = twMerge(baseStyles, className);

  return (
    <div
      className={cardClasses}
      style={{
        boxShadow:
          "rgba(51, 62, 77, 0) 0px 0px 0px 0px, rgba(51, 62, 77, 0) 0px 0px 0px 0px, rgba(51, 62, 77, 0) 0px 0px 0px 0px, rgba(51, 62, 77, 0) 0px 0px 0px 0px, rgba(51, 62, 77, 0) 0px 0px 0px 0px, rgba(51, 62, 77, 0) 0px 0px 0px 0px, rgba(51, 62, 77, 0) 0px 0px 0px 0px, rgba(51, 62, 77, 0) 0px 0px 0px 0px",
      }}
      {...props}
    />
  );
};

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

const CardHeader: React.FC<CardHeaderProps> = ({ className = "", ...props }) => {
  const baseStyles = "flex flex-col space-y-1.5 p-6";
  const headerClasses = twMerge(baseStyles, className);

  return <div className={headerClasses} {...props} />;
};

interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  className?: string;
}

const CardTitle: React.FC<CardTitleProps> = ({ className = "", ...props }) => {
  const baseStyles = "text-2xl font-semibold leading-none tracking-tight";
  const titleClasses = twMerge(baseStyles, className);

  return <h3 className={titleClasses} {...props} />;
};

interface CardDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {
  className?: string;
}

const CardDescription: React.FC<CardDescriptionProps> = ({ className = "", ...props }) => {
  const baseStyles = "text-sm text-muted-foreground";
  const descriptionClasses = twMerge(baseStyles, className);

  return <p className={descriptionClasses} {...props} />;
};

interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

const CardContent: React.FC<CardContentProps> = ({ className = "", ...props }) => {
  const baseStyles = "p-6 pt-0";
  const contentClasses = twMerge(baseStyles, className);

  return <div className={contentClasses} {...props} />;
};

interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

const CardFooter: React.FC<CardFooterProps> = ({ className = "", ...props }) => {
  const baseStyles = "flex items-center p-6 pt-0";
  const footerClasses = twMerge(baseStyles, className);

  return <div className={footerClasses} {...props} />;
};

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent };

