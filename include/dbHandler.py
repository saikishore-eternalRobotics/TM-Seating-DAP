#!/usr/bin/env python3
"""
 * @file dbHandler.py
 * @author Sanyam Bhawsar (sanyam@eternalrobotics.com)
 * @brief The ReportingNode class is a ROS node that publishes inspection reports to MySQL database.
 * @version 1.0.0
 * @date 2024-04-30
 * 
 * @copyright Copyright (c) 2024
"""
import mysql.connector  # type: ignore
import json
import json
import datetime
import decimal  # Add this line to import the decimal module
import os 


class DatabaseHandler:
    def __init__(self, host, user, password, database, schema_file):
        """
        Initializes the DatabaseHandler with the provided host, user, password, database, and schema file.

        Args:
            host (str): The host address of the database.
            user (str): The username for the database connection.
            password (str): The password for the database connection.
            database (str): The name of the database.
            schema_file (str): The path to the schema file for table creation.

        Returns:
            None
        """
        try:
            self.connection = mysql.connector.connect(
                host=host, user=user, passwd=password, database=database
            )
            self.schema_file = schema_file
            self.createTable(self.schema_file)
        except mysql.connector.Error as error:
            print("Failed to connect to MySQL:", error)

    def createTable(self, file_path):
        """
        A function that creates tables in the database based on the queries provided in the specified file.

        Args:
            file_path (str): The path to the file containing SQL queries for table creation.

        Returns:
            None
        """
        try:
            with open(file_path, "r") as file:
                create_table_queries = file.read().split(
                    ";"
                )  # Split queries by semicolon
                cursor = self.connection.cursor()
                for query in create_table_queries:
                    if query.strip():  # Check if query is not empty
                        cursor.execute(query)
                self.connection.commit()
                print("Tables created successfully")
        except mysql.connector.Error as error:
            print("Failed to create tables:", error)
        finally:
            cursor.close()

    def insertData(self, table_name, data, schema):
        """
        Inserts data into a specified table in the database.

        Args:
            table_name (str): The name of the table to insert the data into.
            data (str): The data to be inserted, in JSON format.
            schema (str): The schema definition containing column names and data types.

        Returns:
            None
        """
        try:
            cursor = self.connection.cursor()
            # Convert JSON string to Python dictionary
            data_dict = json.loads(data)

            # Parse the schema to get column names and data types
            schema_lines = schema.strip().split("\n")
            column_data_types = {}
            for line in schema_lines:
                line = line.strip().rstrip(",")
                if line.startswith("`"):
                    parts = line.split()
                    column_name = parts[0].strip("`")
                    data_type = " ".join(parts[1:])
                    column_data_types[column_name] = data_type

            # Ensure that the data types match the column types in the database
            values = []
            for field, value in data_dict.items():
                data_type = column_data_types.get(field)
                if data_type:
                    # Convert value to the appropriate data type
                    if "INT" in data_type:
                        value = int(value)
                    elif "BOOLEAN" in data_type:
                        value = bool(value)
                    elif "FLOAT" in data_type:
                        value = float(value)
                    elif "DOUBLE" in data_type:
                        value = float(value)
                    elif "DECIMAL" in data_type:
                        value = decimal.Decimal(value)
                    elif "DATE" in data_type:
                        value = datetime.datetime.strptime(value, "%Y-%m-%d").date()
                    elif "DATETIME" in data_type:
                        value = datetime.datetime.strptime(value, "%Y-%m-%d %H:%M:%S")
                    elif "TEXT" in data_type:
                        value = str(value)
                    elif "VARCHAR" in data_type:
                        value = str(value)
                    elif "CHAR" in data_type:
                        value = str(value)
                    elif "BLOB" in data_type:
                        value = bytes(value, "utf-8")
                    elif "TIMESTAMP" in data_type:
                        value = datetime.datetime.strptime(value, "%Y-%m-%d %H:%M:%S")
                    elif "TIME" in data_type:
                        value = datetime.datetime.strptime(value, "%H:%M:%S")
                    elif "json" in data_type:
                        value = json.loads(value)
                    # Add more conversions for other data types as needed
                values.append(value)

            # Generate placeholder string for values
            placeholders = ", ".join(["%s"] * len(values))
            # Generate field names string
            field_names = ", ".join(data_dict.keys())

            # Generate SQL INSERT query
            insert_query = (
                f"INSERT INTO {table_name} ({field_names}) VALUES ({placeholders})"
            )

            # Execute the query
            cursor.execute(insert_query, values)

            # Commit changes to the database
            self.connection.commit()
            if cursor.rowcount > 0:
                print("Record inserted successfully")
            else:
                print("Failed to insert record into MySQL table")
        except mysql.connector.Error as error:
            print("Failed to insert record into MySQL table:", error)
        finally:
            cursor.close()

    def fetchData(self, table_name, condition=None):
        """
        Fetches data from a MySQL table based on the given table name and condition.

        Args:
            table_name (str): The name of the table to fetch data from.
            condition (str, optional): The condition to filter the data. Defaults to None.

        Returns:
            list: A list of dictionaries representing the fetched rows. Each dictionary contains the column names as keys and their corresponding values.

        Raises:
            mysql.connector.Error: If there is an error while fetching data from the MySQL table.

        """
        try:
            cursor = self.connection.cursor(dictionary=True)
            # Generate SQL SELECT query
            if condition:
                select_query = f"SELECT * FROM {table_name} WHERE {condition}"
            else:
                select_query = f"SELECT * FROM {table_name}"
            # Execute the query
            cursor.execute(select_query)
            # Fetch all rows
            rows = cursor.fetchall()
            return rows
        except mysql.connector.Error as error:
            print("Failed to fetch data from MySQL table:", error)
        finally:
            cursor.close()

    def updateData(self, table_name, condition, new_data):
        """
        Updates data in a MySQL table based on the provided table name, condition, and new data.

        Args:
            table_name (str): The name of the table to update.
            condition (str): The condition to filter the rows to be updated.
            new_data (str): The new data to update in the table in JSON format.

        Returns:
            None

        Raises:
            mysql.connector.Error: If there is an error while updating the record in the MySQL table.
        """
        try:
            cursor = self.connection.cursor()
            # Convert JSON string to Python dictionary
            new_data_dict = json.loads(new_data)
            # Generate SET clause for update query
            set_clause = ", ".join(
                [f"{key} = '{value}'" for key, value in new_data_dict.items()]
            )
            # Generate SQL UPDATE query
            update_query = f"UPDATE {table_name} SET {set_clause} WHERE {condition}"
            # Execute the query
            cursor.execute(update_query)
            # Commit changes to the database
            self.connection.commit()
            print("Record updated successfully")
        except mysql.connector.Error as error:
            print("Failed to update record in MySQL table:", error)
        finally:
            cursor.close()

    def deleteData(self, table_name, condition):
        """
        Deletes data from a MySQL table based on the provided table name and condition.

        Args:
            table_name (str): The name of the table to delete data from.
            condition (str): The condition to filter the rows to be deleted.

        Returns:
            None

        Raises:
            mysql.connector.Error: If there is an error while deleting the record from the MySQL table.

        Prints:
            "Record deleted successfully" if the record is successfully deleted.
            "Failed to delete record from MySQL table: <error_message>" if there is an error while deleting the record.

        Closes the cursor after the deletion operation.
        """
        try:
            cursor = self.connection.cursor()
            # Generate SQL DELETE query
            delete_query = f"DELETE FROM {table_name} WHERE {condition}"
            # Execute the query
            cursor.execute(delete_query)
            # Commit changes to the database
            self.connection.commit()
            print("Record deleted successfully")
        except mysql.connector.Error as error:
            print("Failed to delete record from MySQL table:", error)
        finally:
            cursor.close()

    def closeConnection(self):
        """
        Closes the connection to the MySQL database if it is currently connected.
        """
        if self.connection.is_connected():
            self.connection.close()
            print("MySQL connection is closed")


if __name__ == "__main__":
    host = "localhost"
    user = "root"
    password = "Eternal@12"
    database = "exide"
    schema_file = "~/catkin_ws/src/exide/db/schema.sql"
    schema_file = os.path.expanduser(schema_file)
    db = DatabaseHandler(host, user, password, database, schema_file)
    # db.createTable("schema.sql")
    # db.insertData("camera", "camera_name,created_on", "'test',CURRENT_TIMESTAMP")
    # db.fetchData("camera")
    # db.updateData("camera", "camera_name = 'test'", "'test1'")
    # db.deleteData("camera", "camera_name = 'test1'")
    db.closeConnection()
