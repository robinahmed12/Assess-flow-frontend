import Image from "next/image";

export const assessFlowMarkSrc = "/assessflow-mark.svg";

export function AssessFlowMark({ size }: { size: number }) {
  return (
    <Image
      src={assessFlowMarkSrc}
      width={size}
      height={size}
      alt=""
      loading="eager"
      className="shrink-0"
    />
  );
}
