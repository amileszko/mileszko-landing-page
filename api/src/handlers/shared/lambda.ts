type AsyncHandler<TEvent, TResult> = (
  event: TEvent,
) => Promise<TResult>;

const createLazyHandler = <TEvent, TResult>(
  createHandler: () => AsyncHandler<TEvent, TResult>,
): AsyncHandler<TEvent, TResult> => {
  let handler: AsyncHandler<TEvent, TResult> | undefined;

  return (event: TEvent): Promise<TResult> => {
    handler ??= createHandler();

    return handler(event);
  };
};

const requireEnv = (name: string): string => {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is not set`);
  }

  return value;
};

export { type AsyncHandler, createLazyHandler, requireEnv };
