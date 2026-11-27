function describeChannel(name: string, isActive: boolean): string {
  return isActive ? `${name} está activo` : `${name} está inactivo`;
}

console.log(describeChannel("Noticias 24", false));
