import java.util.*;
public class Ejemplo02Iterator {
    public static void main(String[] args) {
        HashMap<String, String> cursos = new HashMap<String, String>();
        cursos.put("IS0001", "Fundamentos de Programacion 1");
        cursos.put("IS0002", "Introduccion a la Computacion");
        cursos.put("IS0003", "Estructuras Discretas 1");
        Iterator<Map.Entry<String, String>> iteradorEntradas = cursos.entrySet().iterator();
        System.out.println("Mostrando con formato usando Iterator:");
        while (iteradorEntradas.hasNext()) {
            Map.Entry<String, String> entrada = iteradorEntradas.next();
            System.out.println(entrada.getKey() + " : " + entrada.getValue());
        }
        cursos.clear();
        System.out.println("\nDespués de borrar todo: " + cursos);
    }
}