import PageHeader from "../layout/PageHeader";

interface PlaceholderScreenProps {
  title: string;
}

export default function PlaceholderScreen({ title }: PlaceholderScreenProps) {
  return <PageHeader title={title} />;
}
