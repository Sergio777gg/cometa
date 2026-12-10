CREATE TABLE users (
  id text PRIMARY KEY,
  email text NOT NULL UNIQUE CHECK (email = lower(email)),
  name text NOT NULL,
  role text NOT NULL CHECK (role IN ('administrator', 'leader', 'member')),
  tone text NOT NULL,
  password_hash text NOT NULL
);

CREATE TABLE sessions (
  token_hash text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX sessions_expiry_idx ON sessions(expires_at);
CREATE INDEX sessions_user_idx ON sessions(user_id);

CREATE TABLE projects (
  id text PRIMARY KEY,
  name varchar(60) NOT NULL CHECK (char_length(btrim(name)) >= 3),
  description varchar(300) NOT NULL DEFAULT '',
  status text NOT NULL CHECK (status IN ('active', 'paused', 'done')),
  tone text NOT NULL,
  leader_id text NOT NULL REFERENCES users(id)
);
CREATE INDEX projects_leader_idx ON projects(leader_id);

CREATE TABLE project_members (
  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES users(id),
  PRIMARY KEY (project_id, user_id)
);
CREATE INDEX project_members_user_idx ON project_members(user_id, project_id);

CREATE TABLE tasks (
  id text PRIMARY KEY,
  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title varchar(80) NOT NULL CHECK (char_length(btrim(title)) >= 3),
  description varchar(300) NOT NULL DEFAULT '',
  assignee_id text,
  status text NOT NULL CHECK (status IN ('pending', 'progress', 'done')),
  priority text NOT NULL CHECK (priority IN ('low', 'medium', 'high')),
  created_at date NOT NULL DEFAULT (now() AT TIME ZONE 'America/Bogota')::date,
  due_date date NOT NULL CHECK (due_date >= created_at),
  FOREIGN KEY (project_id, assignee_id) REFERENCES project_members(project_id, user_id)
);
CREATE INDEX tasks_project_assignee_idx ON tasks(project_id, assignee_id);
CREATE INDEX tasks_assignee_idx ON tasks(assignee_id, due_date);
CREATE INDEX tasks_due_status_idx ON tasks(due_date, status);

CREATE TABLE task_history (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  task_id text NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  actor_id text NOT NULL REFERENCES users(id),
  previous_status text CHECK (previous_status IN ('pending', 'progress', 'done')),
  status text NOT NULL CHECK (status IN ('pending', 'progress', 'done')),
  changed_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CHECK (previous_status IS DISTINCT FROM status)
);
CREATE INDEX task_history_task_idx ON task_history(task_id, id DESC);
