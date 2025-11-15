import React from 'react';

import { Body, Container, Head, Heading, Html, Img, Link, Preview, Text } from '@react-email/components';
import { Tailwind } from '@react-email/tailwind';

interface Props {
  otp: string;
  link: string;
}

function MagicLinkEmail({ otp, link }: Props) {
  return (
    <Html>
      <Head />

      <Tailwind>
        <Body className="bg-white font-sans">
          <Preview>Log in with this magic link</Preview>

          <Container className="px-3 mx-auto">
            <Heading className="text-[#333] text-[24px] my-10 mx-0 p-0">Login</Heading>

            <Link href={link} target="_blank" className="text-[#2754C5] text-[14px] underline mb-4 block">
              Click here to log in with this magic link
            </Link>

            <Text className="text-[#333] text-[14px] my-6 mb-3.5">Or, copy and paste this temporary login code:</Text>

            <code className="inline-block py-4 px-[4.5%] w-9/10 bg-[#f4f4f4] rounded-md border border-solid border-[#eee] text-[#333]">{otp}</code>

            <Text className="text-[#ababab] text-[14px] mt-3.5 mb-4">If you didn&apos;t try to login, you can safely ignore this email.</Text>

            <Text className="text-[#ababab] text-[14px] mt-3.5 mb-9.5">
              Hint: You can set a permanent password in Settings & members → My account.
            </Text>

            <Img src="/static/notion-logo.png" width="32" height="32" alt="Notion's Logo" />

            <Text className="text-[#898989] text-[12px] leading-[22px] mt-3 mb-6">
              <Link href="https://notion.so" target="_blank" className="text-[#898989] text-[14px] underline">
                Notion.so
              </Link>
              , the all-in-one workspace
              <br />
              for your notes, tasks, wikis, and databases.
            </Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}

export default MagicLinkEmail;
