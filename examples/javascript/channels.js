function describeChannel(name, isActive) {
  return isActive ? `${name} está activo` : `${name} está inactivo`;
}

const isActive = process.argv.includes("--broken") ? "false" : false;
console.log(describeChannel("Noticias 24", isActive));
