import bycrpt from "bcrypt";

const saltRounds = 10;

export const hashPassword = (password,saltRounds = 10) => {
    const salt = bycrpt.genSaltSync(saltRounds);
    const hashedPassword = bycrpt.hashSync(password,salt);
    return hashedPassword;
}

export const checkPassword = (plain,hashed) => {
    const match = bycrpt.compareSync(plain,hashed);
    return match;
}