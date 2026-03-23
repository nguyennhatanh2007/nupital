import type { GetServerSideProps, InferGetServerSidePropsType } from "next";

import WeddingTemplate from "../components/WeddingTemplate";
import { getLatestWeddingAggregate } from "../lib/db";
import { mapWeddingToWeddingData, type WeddingData } from "../lib/wedding-data";

type HomePageProps = {
  weddingData: WeddingData;
};

export const getServerSideProps: GetServerSideProps<HomePageProps> = async () => {
  const wedding = await getLatestWeddingAggregate();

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
  return <WeddingTemplate data={weddingData} />;
}
