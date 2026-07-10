
-- Grant admin role to existing user (bootstrap) and attach signup trigger
INSERT INTO public.user_roles (user_id, role)
SELECT 'cb9b8816-88e1-4011-9da3-813670b9594c'::uuid, 'admin'::app_role
WHERE NOT EXISTS (
  SELECT 1 FROM public.user_roles
  WHERE user_id = 'cb9b8816-88e1-4011-9da3-813670b9594c'::uuid AND role = 'admin'::app_role
);

DROP TRIGGER IF EXISTS on_auth_user_created_assign_role ON auth.users;
CREATE TRIGGER on_auth_user_created_assign_role
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_role();
