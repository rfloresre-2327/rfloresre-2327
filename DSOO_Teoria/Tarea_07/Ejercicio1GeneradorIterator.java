import java.util.*;
public class Ejercicio1GeneradorIterator {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        HashMap<String, String> cursos = new HashMap<String, String>();
        String continuar = "s";
        System.out.println("--- 1. REGISTRO DE CURSOS ---");
        while (continuar.equalsIgnoreCase("s")) {
            System.out.print("Ingrese el nombre del curso: ");
            String nombre = sc.nextLine();
            if (nombre.length() >= 2) {
                String baseKey = nombre.substring(0, 2).toUpperCase();
                String key = baseKey;
                int contador = 1;
                while (cursos.containsKey(key)) {
                    key = baseKey + contador;
                    contador++;
                }
                cursos.put(key, nombre);
                System.out.println("-> Registrado con código: " + key);
            }
            System.out.print("¿Registrar otro? (s/n): ");
            continuar = sc.nextLine();
        }
        System.out.println("\n--- 2. LISTADO DE CURSOS REGISTRADOS (CON ITERATOR) ---");
        Iterator<Map.Entry<String, String>> it = cursos.entrySet().iterator();
        while (it.hasNext()) {
            Map.Entry<String, String> entry = it.next();
            System.out.println("Código: " + entry.getKey() + " | Nombre: " + entry.getValue());
        }
        System.out.println("\n--- 3. CONSULTA DE CURSOS ---");
        String consulta = "s";
        while (consulta.equalsIgnoreCase("s")) {
            System.out.print("Ingrese el código a buscar: ");
            String codigoBuscado = sc.nextLine().toUpperCase();
            if (cursos.containsKey(codigoBuscado)) {
                System.out.println("Curso encontrado: " + cursos.get(codigoBuscado));
            } else {
                System.out.println("Código no existe.");
            } 
            System.out.print("¿Consultar otro código? (s/n): ");
            consulta = sc.nextLine();
        }
        sc.close();
    }
}