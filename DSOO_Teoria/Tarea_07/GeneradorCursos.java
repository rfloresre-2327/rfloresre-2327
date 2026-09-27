import java.util.*;

public class GeneradorCursos {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        HashMap<String, String> cursos = new HashMap<String, String>(); 
        String continuar = "s";
        System.out.println("--- REGISTRO DE CURSOS ---");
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
                System.out.println("Curso registrado con éxito. Código autogenerado: " + key);
            } else {
                System.out.println("El nombre del curso debe tener al menos 2 caracteres.");
            }
            System.out.print("¿Desea registrar otro curso? (s/n): ");
            continuar = sc.nextLine();
        }
        System.out.println("\n--- CONSULTA DE CURSOS ---");
        String consulta = "s";
        while (consulta.equalsIgnoreCase("s")) {
            System.out.print("Ingrese el código del curso a buscar: ");
            String codigoBuscado = sc.nextLine().toUpperCase();
            if (cursos.containsKey(codigoBuscado)) {
                System.out.println("El curso correspondiente es: " + cursos.get(codigoBuscado));
            } else {
                System.out.println("No se encontró ningún curso con ese código.");
            }
            System.out.print("¿Desea consultar otro código? (s/n): ");
            consulta = sc.nextLine();
        }
        sc.close();
    }
}