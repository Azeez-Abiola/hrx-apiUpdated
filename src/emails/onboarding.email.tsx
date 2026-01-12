import { Body, Container, Head, Heading, Hr, Html, Img, Link, Preview, Section, Tailwind, Text } from '@react-email/components';
import { SUPPORT_EMAIL } from '../core/utils/constants';

interface Props {
  firstName: string;
  link: string;
  otp: string;
}

const OnboardingEmail = ({ link, otp, firstName }: Props) => {
  return (
    <Html>
      <Head />

      <Tailwind>
        <Body className="bg-white font-sans">
          <Preview>Complete Your UACN Onboarding Documents</Preview>

          <Container className="p-10  mx-auto max-w-[900px]">
            <Section className="-ml-4">
              <Img
                src="https://res.cloudinary.com/dgdu2dyce/image/upload/v1763254277/hrms_byyweo.png"
                width="195"
                height="44"
                alt="HRMS"
                className="object-contain"
              />
            </Section>

            <Heading className="text-left text-black font-normal text-2xl mt-4 mx-0 p-0">Complete Your UACN Onboarding Documents</Heading>

            <Section className="mt-4">
              <Text className="text-base text-left text-[#333333]">Dear {firstName},</Text>

              <Text className="mt-4 text-base text-left text-[#333333]">
                Congratulations on moving forward in the recruitment process with <strong>UACN</strong>. To complete your onboarding, we require you
                to fill out and submit a few essential documents.
              </Text>

              <Text className="mt-4 text-base text-left text-[#333333]">
                Please click the link below to access your secure document portal: 👉{' '}
                <Link href={link} target="_blank" className="text-[#EF0909] underline">
                  Complete Your Documents
                </Link>
              </Text>

              <Text className="mt-4 text-base text-left text-[#333333]">
                <span>
                  Your <strong>unique access code</strong> is: <strong>{otp}</strong>
                </span>

                <br />

                <span>(This code is required to verify your identity and must not be shared.)</span>
              </Text>

              <Text className="mt-4 text-base text-left text-[#333333]">
                <span>
                  Kindly ensure all information is accurate and submitted within
                  <strong> 5 working days</strong> of receiving this email. If you encounter any issues accessing the form or uploading your
                  documents, please reach out to{' '}
                </span>

                <Link href={`mailto:${SUPPORT_EMAIL}`} target="_blank" className="text-[#EF0909] underline">
                  {SUPPORT_EMAIL}
                </Link>

                <span> for assistance.</span>
              </Text>

              <Text className="mt-4 text-base text-left text-[#333333]">We look forward to having you on board.</Text>
            </Section>

            <Hr className="my-2" />

            <Section className="mt-4">
              <Section className="">
                <Img
                  src="https://res.cloudinary.com/dgdu2dyce/image/upload/v1763254278/signature_bqxg9k.png"
                  width="99"
                  height="50"
                  alt="HRMS Signature"
                  className="object-contain"
                />
              </Section>

              <Text className="mt-6 text-base text-left leading-none text-[#333333]">Warm Regards,</Text>
              <Text className="text-base text-left leading-none text-[#333333]">The UACN Human Resources Team</Text>
              <Text className="text-base text-left font-semibold leading-none text-[#333333]">UAC of Nigeria PLC</Text>

              <Text className="mt-6 text-sm text-left text-[#999999]">This is a system generated message. Do not reply.</Text>
            </Section>

            <Hr className="my-2" />

            <Section className="mt-4">
              <Section className="-ml-4">
                <Img
                  src="https://res.cloudinary.com/dgdu2dyce/image/upload/v1763254277/hrms-black-and-white_pmxx86.png"
                  width="195"
                  height="44"
                  alt="HRMS"
                  className="object-contain"
                />
              </Section>

              <Text className="mt-6 text-sm text-left text-[#999999]">
                <span>Copyright © 2025 HRMS.</span>

                <br />

                <span>A better company begins with a personalised shipment experience.</span>
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

export default OnboardingEmail;
