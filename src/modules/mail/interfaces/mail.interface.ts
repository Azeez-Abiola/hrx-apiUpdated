import React from 'react';

type EmailOptions = {
  subject: string;
  to: string;
  text: string;
  react: React.ReactNode;
};

export type SingleEmailOptions = EmailOptions;

export type BatchEmailOptions = { data: EmailOptions[] };
