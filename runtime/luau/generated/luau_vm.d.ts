export interface LuauModule {
  ccall(
    name: string,
    returnType: 'number' | 'string',
    argumentTypes: ('number' | 'string')[],
    args: (number | string)[],
  ): number | string
}

export default function createLuauModule(options: {
  print: (line: string) => void
  printErr: (line: string) => void
}): Promise<LuauModule>
