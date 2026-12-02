import { useStructuredData } from "@components/hooks";
import { type Graph } from "schema-dts";

const Head = () => {
  const { entities } = useStructuredData();

  const graph: Graph = {
    "@context": "https://schema.org",
    "@graph": entities,
  };

  return (
    <script type="application/ld+json">
      {JSON.stringify(graph)}
    </script>
  );
};

export default Head;
