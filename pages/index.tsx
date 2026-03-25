import type { GetServerSideProps, InferGetServerSidePropsType } from "next";
import Head from "next/head";

import WeddingTemplate from "../components/WeddingTemplate";
import { mapWeddingToWeddingData, type WeddingData } from "../lib/wedding-data";
import { prisma } from "../lib/prisma";

type HomePageProps = {
  weddingData: WeddingData;
};

export const getServerSideProps: GetServerSideProps<HomePageProps> = async () => {
  const wedding = await prisma.wedding.findFirst({
    include: {
      loveStory: {
        orderBy: {
          order: "asc",
        },
      },
      bankQrInfo: true,
      weddingEvents: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  if (!wedding) {
    return {
      notFound: true,
    };
  }

  const weddingData = mapWeddingToWeddingData(wedding);

  return {
    props: {
      weddingData,
    },
  };
};

export default function HomePage({
  weddingData,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  const THUMBNAIL = "https://ngocdat.thiepcuoi.art/uploads/1774146508204-z7645250274923_fe8410886929825cdfebee11a7ec0298-w768.jpg"; // ảnh cố định bạn muốn

  return (
    <>
      <Head>
		  <title>Thiệp cưới Ngọc & Đạt</title>
		  <meta name="description" content={`Trân trọng kính mời bạn đến dự lễ thành hôn của ${weddingData.groomName} & ${weddingData.brideName}`} />
		  
		  {/* Open Graph / Facebook / Zalo */}
		  <meta property="og:type" content="website" />
		  <meta property="og:title" content={`Thiệp cưới Ngọc & Đạt`} />
		  <meta property="og:description" content="Sự hiện diện của bạn là niềm vinh hạnh của gia đình chúng tôi." />
		  <meta property="og:image" content={THUMBNAIL} />
		  <meta property="og:image:width" content="1200" />
		  <meta property="og:image:height" content="630" />

		  {/* Twitter */}
		  <meta name="twitter:card" content="summary_large_image" />
		  <meta name="twitter:title" content={`Thiệp cưới ${weddingData.groomName} & ${weddingData.brideName}`} />
		  <meta name="twitter:image" content={THUMBNAIL} />
		</Head>
      <WeddingTemplate data={weddingData} />
    </>
  );
}