import Image from 'next/image';

type ProductTubTeaseProps = {
  imageAlt: string;
  variant: 'hero' | 'section' | 'compact';
};

export function ProductTubTease({ imageAlt, variant }: ProductTubTeaseProps) {
  const glitchClassName =
    variant === 'hero'
      ? 'product-tease-glitch relative w-full max-w-none sm:max-w-[340px] md:max-w-[420px] lg:max-w-[500px] mx-auto overflow-hidden rounded-none sm:rounded-lg aspect-4/5'
      : variant === 'compact'
        ? 'product-tease-glitch relative w-full max-w-xl mx-auto overflow-hidden aspect-3/2'
        : 'product-tease-glitch relative w-full max-w-md mx-auto overflow-hidden rounded-lg aspect-4/5';

  const sizes =
    variant === 'hero'
      ? '(max-width: 640px) 100vw, (max-width: 768px) 340px, (max-width: 1024px) 420px, 500px'
      : variant === 'compact'
        ? '(max-width: 640px) 100vw, 576px'
        : '(max-width: 768px) 100vw, 48rem';

  const figure = (
    <figure className="w-full flex flex-col items-center gap-4">
      <div className={glitchClassName}>
        <Image
          src="/MOCKUP.png"
          alt={imageAlt}
          fill
          className="product-tease-base object-contain"
          sizes={sizes}
          priority={variant === 'hero' || variant === 'compact'}
        />
        <Image
          src="/MOCKUP.png"
          alt=""
          aria-hidden="true"
          fill
          className="product-tease-layer product-tease-layer-green object-contain pointer-events-none select-none"
          sizes={sizes}
        />
        <Image
          src="/MOCKUP.png"
          alt=""
          aria-hidden="true"
          fill
          className="product-tease-layer product-tease-layer-red object-contain pointer-events-none select-none"
          sizes={sizes}
        />
      </div>
      <figcaption />
    </figure>
  );

  if (variant === 'compact') {
    return (
      <div
        className="w-full max-w-4xl flex flex-col items-center mt-6 py-4 px-2"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0.72)), url('/SISELOGOblack.png')",
          backgroundRepeat: 'repeat, repeat',
          backgroundSize: 'auto, 190px auto',
          backgroundPosition: '0 0, 0 20px',
          backgroundBlendMode: 'normal, multiply',
        }}
      >
        {figure}
      </div>
    );
  }

  if (variant === 'hero') {
    return (
      <div className="w-[calc(100%+3rem)] -mx-6 sm:mx-0 sm:w-full flex flex-col items-center">
        <div
          className="w-full rounded-none px-0 h-[400px] sm:h-[520px] md:h-[600px] lg:h-[700px] flex flex-col items-center sm:max-w-[380px] md:max-w-[500px] lg:max-w-[580px] sm:rounded-xl sm:px-4"
          style={{
            border: '1px solid var(--border)',
            backgroundImage:
              "linear-gradient(rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0.72)), url('/BLACKLOGO.png')",
            backgroundRepeat: 'repeat, space',
            backgroundSize: '400px, 560px auto',
            backgroundPosition: '0 0, center 5px',
            backgroundBlendMode: 'normal, multiply',
          }}
        >
          {figure}
        </div>
      </div>
    );
  }

  return (
    <section
      className="w-full max-w-3xl mt-24 flex flex-col items-center gap-4 pb-8"
      style={{
        borderTop: '1px solid var(--border)',
        paddingTop: '4rem',
        backgroundImage:
          "linear-gradient(rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0.72)), url('/SISELOGOblack.png')",
        backgroundRepeat: 'repeat, repeat',
        backgroundSize: 'auto, 190px auto',
        backgroundPosition: '0 0, 0 20px',
        backgroundBlendMode: 'normal, multiply',
      }}
    >
      {figure}
    </section>
  );
}
