INSERT INTO users (id, email, name, role, tone, password_hash) VALUES
  ('valentina', 'valentina@cometa.test', 'Valentina Rojas', 'administrator', 'violet', $1),
  ('mateo', 'mateo@cometa.test', 'Mateo Ruiz', 'leader', 'blue', $2),
  ('laura', 'laura@cometa.test', 'Laura Gómez', 'member', 'rose', $3),
  ('andres', 'andres@cometa.test', 'Andrés López', 'member', 'green', $4),
  ('sofia', 'sofia@cometa.test', 'Sofía Pérez', 'member', 'amber', $5);
