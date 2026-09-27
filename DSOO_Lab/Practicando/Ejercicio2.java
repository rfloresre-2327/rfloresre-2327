import java.util.*;
public class Ejercicio2{
    public static void main(String[] args){
        Scanner sc= new Scanner(System.in);
        String[] nombre= new String[5];
        int[] hp= new int[5];
        for (int i=0; i<nombre.length; i++){
            hp[i]=(int)(Math.random()*5)+1;
            System.out.println("Ingrese el nombre del solados "+(i+1)+ ":");
            nombre[i]= sc.nextLine();
        }
        System.out.println("Los datos de los solados son:");
        for (int i=0; i<nombre.length; i++){ 
        System.out.println("Soldado" + (i+1) + ":" + nombre[i] + "Nivel de vida: " + hp[i]);
        }
    }
}