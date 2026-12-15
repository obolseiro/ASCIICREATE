declare module "gifenc" {
  export function GIFEncoder(): {
    writeFrame(
      data: Uint8Array,
      w: number,
      h: number,
      opts: { palette: number[][]; delay: number },
    ): void;
    finish(): void;
    bytes(): Uint8Array<ArrayBuffer>;
  };
}
